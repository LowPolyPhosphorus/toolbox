import { Badge, Box, Heading, Image, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import { useEffect, useMemo, useRef, useState } from 'react'

// "Dumped bucket of legos" pile: exactly the 4 provided images, each falls once.
// Deterministic AABB pile: for each piece (in drop order) we compute where it
// lands by resting it on the floor or on top of any already-landed piece it
// overlaps. No z-axis: DOM order means later pieces render on top.
// Animation is a one-shot CSS transform (efficient, no per-frame JS state).
const DUMP = [
  { left: 6, w: 58, rot: -10, x: -10, delay: 0 },
  { left: 34, w: 54, rot: 9, x: 12, delay: 0.18 },
  { left: 12, w: 56, rot: -5, x: -6, delay: 0.36 },
  { left: 28, w: 54, rot: 11, x: 8, delay: 0.54 }
]

const FallingCollage = ({ images }) => {
  const [sizes, setSizes] = useState({})
  const [boxW, setBoxW] = useState(340)
  const roRef = useRef(null)

  const srcs = useMemo(() => {
    const list = Array.isArray(images) ? images.filter(Boolean) : []
    // unique, preserve order, max 4
    return Array.from(new Set(list)).slice(0, 4)
  }, [images])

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
  }, [images])

  const onBox = node => {
    if (!node || typeof ResizeObserver === 'undefined') return
    if (roRef.current) return
    const ro = new ResizeObserver(entries => {
      const r = entries[0] && entries[0].contentRect
      if (r && r.width) setBoxW(w => (Math.abs(w - r.width) < 1 ? w : r.width))
    })
    ro.observe(node)
    roRef.current = ro
  }

  useEffect(
    () => () => {
      if (roRef.current) {
        roRef.current.disconnect()
        roRef.current = null
      }
    },
    []
  )

  const ready = tiles.length > 0 && Object.keys(sizes).length === tiles.length

  const layout = useMemo(() => {
    const W = boxW || 340
    const floor = -8
    const placed = []
    return tiles.map((t, idx) => {
      const aspect = sizes[t.i] || 16 / 10
      const wPx = (t.w / 100) * W
      const hPx = wPx / aspect
      const leftPx = (t.left / 100) * W
      // drop it: find highest surface it lands on (hitbox pile)
      let bottom = floor
      for (let k = 0; k < placed.length; k++) {
        const p = placed[k]
        const overlap =
          Math.min(leftPx + wPx, p.left + p.w) - Math.max(leftPx, p.left)
        if (overlap > wPx * 0.2) {
          bottom = Math.max(bottom, p.bottom + p.h - 10)
        }
      }
      const item = {
        ...t,
        leftPx,
        wPx,
        hPx,
        bottom,
        drop: -(hPx + bottom + 260 + idx * 60)
      }
      placed.push({ left: leftPx, w: wPx, h: hPx, bottom })
      return item
    })
  }, [tiles, sizes, boxW])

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
        bg: '#0f141a',
        '@keyframes cad-drop': {
          '0%': {
            transform:
              'translate3d(var(--x), var(--drop), 0) rotate(calc(var(--rot) * 0.35))',
            opacity: 0
          },
          '10%': { opacity: 0.96 },
          '100%': {
            transform: 'translate3d(0px, 0px, 0) rotate(var(--rot))',
            opacity: 0.96
          }
        }
      }}
    >
      {layout.map(tile => (
        <Box
          key={tile.key}
          sx={{
            position: 'absolute',
            left: tile.left + '%',
            bottom: tile.bottom,
            width: tile.w + '%',
            maxWidth: '340px',
            transformOrigin: '50% 80%',
            '--drop': tile.drop + 'px',
            '--rot': tile.rot + 'deg',
            '--x': tile.x + 'px',
            animation: ready
              ? 'cad-drop 0.75s cubic-bezier(.2,.85,.25,1) forwards'
              : 'none',
            animationDelay: ready ? tile.delay + 's' : undefined,
            opacity: ready ? 0 : 0.001,
            willChange: 'transform'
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
      ))}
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
