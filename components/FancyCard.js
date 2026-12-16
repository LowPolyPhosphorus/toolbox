import { Badge, Box, Heading, Image, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import { useEffect, useMemo, useState } from 'react'

// "Dumped bucket of legos" pile: exactly the 4 images, each falls once.
// Simple 2D hitbox pile (AABB): pieces fall with gravity and land on the
// floor or on top of pieces they overlap. No z-axis / no behind-layering:
// DOM order means later pieces render on top, and collision resolves by
// resting the falling piece on the piece it hits.
const DUMP = [
  { left: 8, w: 56, rot: -10, vx: 3, delay: 0 },
  { left: 36, w: 52, rot: 9, vx: -2, delay: 0.18 },
  { left: 14, w: 54, rot: -5, vx: 2, delay: 0.36 },
  { left: 28, w: 52, rot: 11, vx: -2, delay: 0.54 }
]

const FallingCollage = ({ images }) => {
  const [sizes, setSizes] = useState({})
  const [box, setBox] = useState({ w: 340, h: 220 })
  const [pos, setPos] = useState(null)
  const roRef = useState({ current: null })[0]

  const srcs = useMemo(
    () => (Array.isArray(images) ? images.slice(0, 4) : []),
    [images]
  )
  const tiles = useMemo(
    () =>
      DUMP.slice(0, srcs.length).map((d, i) => ({
        ...d,
        src: srcs[i],
        i,
        key: 'cad-' + i
      })),
    [srcs]
  )

  useEffect(() => {
    setSizes({})
    setPos(null)
  }, [images])

  const onBox = node => {
    if (!node || typeof ResizeObserver === 'undefined') return
    if (roRef.current) return
    const ro = new ResizeObserver(entries => {
      const r = entries[0] && entries[0].contentRect
      if (r && r.width && r.height)
        setBox(b =>
          Math.abs(b.w - r.width) < 1 && Math.abs(b.h - r.height) < 1
            ? b
            : { w: r.width, h: r.height }
        )
    })
    ro.observe(node)
    roRef.current = ro
  }

  const ready = tiles.length > 0 && Object.keys(sizes).length === tiles.length

  useEffect(() => {
    if (!ready) return
    let raf = 0
    let stopped = false
    const W = box.w || 340
    const H = box.h || 220
    const floorY = H - 8

    const bodies = tiles.map((t, i) => {
      const aspect = sizes[t.i] || 16 / 10
      const w = (t.w / 100) * W
      const h = w / aspect
      return {
        i,
        x: (t.left / 100) * W,
        y: -h - 40 - i * 80,
        w,
        h,
        vx: t.vx,
        vy: 0,
        rot: t.rot,
        vr: t.rot * 0.02,
        delay: t.delay,
        settled: false
      }
    })

    const startedAt = performance.now()
    const step = now => {
      if (stopped) return
      const tSec = (now - startedAt) / 1000
      let allSettled = true

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        if (b.settled) continue
        if (tSec < b.delay) {
          allSettled = false
          continue
        }
        b.vy += 1.1
        b.x += b.vx * 0.16
        b.y += b.vy
        b.rot += b.vr

        if (b.x < -8) {
          b.x = -8
          b.vx *= -0.25
        }
        if (b.x + b.w > W + 8) {
          b.x = W + 8 - b.w
          b.vx *= -0.25
        }

        if (b.y + b.h >= floorY) {
          b.y = floorY - b.h
          b.vy = 0
          b.vx = 0
          b.vr = 0
          b.settled = true
        }

        for (let j = 0; j < i; j++) {
          const p = bodies[j]
          const overlap = Math.min(b.x + b.w, p.x + p.w) - Math.max(b.x, p.x)
          if (overlap > b.w * 0.2) {
            const top = p.y - b.h + 10
            if (b.y >= top && b.y <= p.y + p.h * 0.5 && b.vy >= 0) {
              b.y = top
              b.vy = 0
              b.vx = 0
              b.vr = 0
              b.settled = true
            }
          }
        }
        if (!b.settled) allSettled = false
      }

      setPos(bodies.map(b => ({ x: b.x, y: b.y, rot: b.rot, w: b.w, h: b.h })))
      if (!allSettled && tSec < 6) raf = requestAnimationFrame(step)
    }

    raf = requestAnimationFrame(step)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
    }
  }, [ready, tiles, sizes, box.w, box.h])

  const onImgLoad = (i, e) => {
    const n = e.currentTarget
    if (n && n.naturalWidth && n.naturalHeight) {
      const aspect = n.naturalWidth / n.naturalHeight
      setSizes(s => (s[i] ? s : { ...s, [i]: aspect }))
    } else {
      setSizes(s => (s[i] ? s : { ...s, [i]: 16 / 10 }))
    }
  }

  return (
    <Box
      ref={onBox}
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        bg: '#0f141a'
      }}
    >
      {tiles.map((tile, idx) => {
        const p = pos && pos[idx]
        const style = p
          ? {
              transform:
                'translate3d(' +
                p.x +
                'px,' +
                p.y +
                'px,0) rotate(' +
                p.rot +
                'deg)',
              opacity: 0.96
            }
          : { transform: 'translate3d(-999px,-999px,0)', opacity: 0 }
        return (
          <Box
            key={tile.key}
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: tile.w + '%',
              maxWidth: '340px',
              transformOrigin: '50% 80%',
              willChange: 'transform',
              ...style
            }}
          >
            <Box
              as="img"
              src={tile.src}
              alt=""
              loading="eager"
              decoding="async"
              draggable={false}
              onLoad={e => onImgLoad(tile.i, e)}
              onError={() =>
                setSizes(s => (s[tile.i] ? s : { ...s, [tile.i]: 16 / 10 }))
              }
              sx={{
                display: 'block',
                width: '100%',
                height: 'auto',
                borderRadius: '10px',
                boxShadow: '0 10px 28px rgba(0,0,0,0.35)',
                userSelect: 'none'
              }}
            />
          </Box>
        )
      })}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          bg: 'linear-gradient(180deg, rgba(0,0,0,0.30), rgba(0,0,0,0.62))'
        }}
      />
      <Box sx={{ position: 'absolute', inset: 0, bg: 'rgba(0,0,0,0.24)' }} />
    </Box>
  )
}

const parseColor = value => {
  if (!value || typeof value !== 'string') return null
  const v = value.trim()
  if (v.startsWith('#')) {
    const hex = v.slice(1)
    if (hex.length === 3) {
      return hex.split('').map(c => parseInt(c + c, 16))
    }
    if (hex.length === 6 || hex.length === 8) {
      return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
    }
    return null
  }
  const m = v.match(/rgba?\(([^)]+)\)/i)
  if (m) {
    const parts = m[1]
      .split(/[\s,\/]+/)
      .filter(Boolean)
      .map(Number)
    if (parts.length >= 3 && parts.slice(0, 3).every(n => !Number.isNaN(n))) {
      return parts.slice(0, 3)
    }
  }
  return null
}

const luminance = ([r, g, b]) => {
  const chan = [r, g, b].map(x => {
    const s = x / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2]
}

const isLightColor = value => {
  const rgb = parseColor(value)
  if (!rgb) return null
  return luminance(rgb) > 0.62
}

const averageImageLuminance = src =>
  new Promise(resolve => {
    if (!src || typeof window === 'undefined') return resolve(null)
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const size = 24
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) return resolve(null)
        ctx.drawImage(img, 0, 0, size, size)
        const data = ctx.getImageData(0, 0, size, size).data
        let total = 0
        let count = 0
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3] / 255
          if (a < 0.1) continue
          total += luminance([data[i], data[i + 1], data[i + 2]]) * a
          count += a
        }
        if (!count) return resolve(null)
        resolve(total / count)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })

const useImageMeta = src => {
  const [meta, setMeta] = useState({ ratio: null, avgLum: null })
  useEffect(() => {
    let cancelled = false
    if (!src) {
      setMeta({ ratio: null, avgLum: null })
      return undefined
    }
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = async () => {
      const ratio =
        img.naturalWidth && img.naturalHeight
          ? img.naturalWidth / img.naturalHeight
          : null
      const avgLum = await averageImageLuminance(src)
      if (!cancelled) setMeta({ ratio, avgLum })
    }
    img.onerror = () => {
      if (!cancelled) setMeta({ ratio: null, avgLum: null })
    }
    img.src = src
    return () => {
      cancelled = true
    }
  }, [src])
  return meta
}

const pickDescriptionColor = ({
  backgroundImage,
  backgroundColor,
  explicit
}) => {
  if (explicit) return explicit
  const light = isLightColor(backgroundColor)
  if (light === true) return 'rgba(23,23,29,0.78)'
  if (light === false) return 'rgba(255,255,255,0.88)'
  return 'rgba(255,255,255,0.88)'
}

export default function FancyCard({
  item,
  sx = {},
  onMobile,
  onHover,
  onHoverLeave
}) {
  const {
    background: rawBackground,
    backgroundColor,
    backgroundSize,
    titleColor,
    descriptionColor,
    arrowColor,
    name,
    description,
    img,
    imgSx,
    icon,
    url,
    tag,
    slack,
    fallingImages
  } = item

  const isUrl =
    rawBackground &&
    (rawBackground.startsWith('http') || rawBackground.startsWith('/'))
  const background = isUrl
    ? `url(${rawBackground}) center/cover no-repeat`
    : rawBackground
  const title = titleColor || '#ffffff'

  const bgMeta = useImageMeta(isUrl ? rawBackground : null)
  const logoMeta = useImageMeta(img || null)

  const effectiveBgColor = backgroundColor || (!isUrl ? rawBackground : null)
  const bgLight = isUrl
    ? bgMeta.avgLum == null
      ? isLightColor(effectiveBgColor)
      : bgMeta.avgLum > 0.62
    : isLightColor(effectiveBgColor)
  const descriptionText = isUrl
    ? bgLight === true
      ? 'rgba(23,23,29,0.78)'
      : 'rgba(255,255,255,0.88)'
    : descriptionColor ||
      (bgLight === true ? 'rgba(23,23,29,0.78)' : 'rgba(255,255,255,0.88)')
  const logoRatio = logoMeta.ratio
  const showTitle =
    !img || (logoRatio != null && Math.abs(logoRatio - 1) <= 0.25)
  const logoWide = img && logoRatio != null && logoRatio > 1.25
  const logoTall = img && logoRatio != null && logoRatio < 0.8

  return (
    <Box
      as="a"
      href={url}
      target="_blank"
      rel="noopener"
      className={`plausible-event-name=${name.replace(' ', '-')}`}
      onMouseOver={onHover}
      onMouseLeave={onHoverLeave}
      sx={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '190px',
        height: '100%',
        p: 3,
        borderRadius: 'var(--radius-card)',
        overflow: 'hidden',
        textDecoration: 'none',
        background,
        ...(backgroundSize && { backgroundSize }),
        color: '#ffffff',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: 'var(--shadow-card)',
        transition: `transform var(--duration-medium) var(--ease-playful), box-shadow var(--duration-medium) var(--ease-playful)`,
        ':hover,:focus': {
          transform: 'translateY(-4px)',
          boxShadow: 'var(--shadow-raised)'
        },
        ...sx
      }}
    >
      {Array.isArray(fallingImages) && fallingImages.length > 0 && (
        <FallingCollage images={fallingImages} />
      )}
      <Box
        sx={{
          position: 'absolute',
          top: 3,
          right: 3,
          opacity: 0.55,
          display: 'flex',
          zIndex: 2
        }}
      >
        <Icon glyph="external" size={24} color={arrowColor || 'currentColor'} />
      </Box>

      {item.upcoming && (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            right: -38,
            bg: 'var(--hc-yellow)',
            color: '#1f2d3d',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            px: '44px',
            py: '7px',
            transform: 'rotate(35deg)',
            boxShadow: '0 2px 10px rgba(0,0,0,0.22)',
            zIndex: 3,
            pointerEvents: 'none'
          }}
        >
          Upcoming
        </Box>
      )}

      <Box
        sx={{ position: 'relative', zIndex: 1, mb: 3, pr: img ? '44px' : 0 }}
      >
        {img ? (
          <Image
            src={img}
            alt={showTitle ? '' : name}
            sx={{
              width: logoWide
                ? ['min(100%, 260px)', 'min(100%, 320px)']
                : ['64px', logoTall ? '84px' : '72px'],
              height: logoWide
                ? ['64px', '84px']
                : ['64px', logoTall ? '84px' : '72px'],
              maxWidth: 'calc(100% - 8px)',
              objectFit: 'contain',
              objectPosition: 'left center',
              display: 'block',
              ...imgSx
            }}
          />
        ) : icon ? (
          <Icon glyph={icon} size={52} color={title} />
        ) : null}
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        {showTitle && (
          <Heading
            as="h3"
            sx={{
              fontFamily: 'body',
              color: title,
              fontSize: '20px',
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              mb: 1
            }}
          >
            {name}
          </Heading>
        )}
        <Text
          as="p"
          sx={{
            color: descriptionText,
            fontSize: '16px',
            lineHeight: 1.45,
            mb: 0
          }}
        >
          {description}
        </Text>

        {tag && (
          <Badge
            sx={{
              bg: title,
              color: '#17171d',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: 'circle',
              px: 2,
              py: '3px',
              mt: 2,
              display: 'inline-block'
            }}
          >
            #{tag}
          </Badge>
        )}

        {slack && (
          <Box sx={{ mt: 2 }}>
            <Text
              as="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                fontSize: 1,
                color: descriptionText,
                opacity: 0.9
              }}
            >
              <Icon glyph="slack" size={14} color="currentColor" />
              {`#${slack.name}`}
            </Text>
          </Box>
        )}
      </Box>
    </Box>
  )
}
