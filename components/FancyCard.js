import { Badge, Box, Heading, Image, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import { useEffect, useMemo, useRef, useState } from 'react'

// "Dumped bucket of legos" pile: exactly the 4 provided images, each falls once.
// Uses Matter.js for real 2D hitboxes/piling. Hitboxes are traced from the
// image's visible (non-transparent) pixels, not the full image rectangle.
const DUMP = [
  { left: 0.08, w: 0.58, rot: -0.18 },
  { left: 0.36, w: 0.54, rot: 0.16 },
  { left: 0.14, w: 0.56, rot: -0.09 },
  { left: 0.28, w: 0.54, rot: 0.2 }
]

const imageHitbox = (img, maxDim = 24) => {
  try {
    const nw = img.naturalWidth || 0
    const nh = img.naturalHeight || 0
    if (!nw || !nh) return null
    const scale = Math.min(1, maxDim / Math.max(nw, nh))
    const cols = Math.max(6, Math.round(nw * scale))
    const rows = Math.max(6, Math.round(nh * scale))
    const canvas = document.createElement('canvas')
    canvas.width = cols
    canvas.height = rows
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.clearRect(0, 0, cols, rows)
    ctx.drawImage(img, 0, 0, cols, rows)
    const data = ctx.getImageData(0, 0, cols, rows).data
    const mask = new Array(cols * rows).fill(false)
    let minX = cols,
      minY = rows,
      maxX = -1,
      maxY = -1,
      count = 0
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4
        const a = data[i + 3]
        const solid = a > 30
        if (solid) {
          mask[y * cols + x] = true
          count++
          if (x < minX) minX = x
          if (y < minY) minY = y
          if (x > maxX) maxX = x
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX < minX || maxY < minY || count < 6) return null
    // If it fills almost the whole box, a rect is equivalent/cheaper.
    const boxArea = (maxX - minX + 1) * (maxY - minY + 1)
    if (count / boxArea > 0.92)
      return { mask, cols, rows, minX, minY, maxX, maxY, simple: true }
    return { mask, cols, rows, minX, minY, maxX, maxY, simple: false }
  } catch {
    return null
  }
}

const buildCompoundParts = (Matter, hit, w, h) => {
  const Bodies = Matter.Bodies
  if (!hit) return [Bodies.rectangle(0, 0, w, h)]

  const { mask, cols, rows, minX, minY, maxX, maxY, simple } = hit
  if (simple) {
    const bw = (maxX - minX + 1) * (w / cols)
    const bh = (maxY - minY + 1) * (h / rows)
    const cx = (minX + (maxX - minX + 1) / 2) * (w / cols) - w / 2
    const cy = (minY + (maxY - minY + 1) / 2) * (h / rows) - h / 2
    return [Bodies.rectangle(cx, cy, bw, bh)]
  }

  const cellW = w / cols
  const cellH = h / rows
  const parts = []

  // Merge horizontal runs of occupied pixels into rectangles.
  for (let y = minY; y <= maxY; y++) {
    let x = minX
    while (x <= maxX) {
      while (x <= maxX && !mask[y * cols + x]) x++
      if (x > maxX) break
      let x2 = x
      while (x2 <= maxX && mask[y * cols + x2]) x2++
      const rw = (x2 - x) * cellW
      const rh = cellH
      const cx = x * cellW + rw / 2 - w / 2
      const cy = y * cellH + rh / 2 - h / 2
      parts.push(
        Bodies.rectangle(cx, cy, Math.max(1, rw - 0.6), Math.max(1, rh - 0.6))
      )
      x = x2
    }
  }

  if (!parts.length) return [Bodies.rectangle(0, 0, w, h)]
  // Cap part count for perf; fall back to bounding rect if extreme.
  if (parts.length > 90) {
    const bw = (maxX - minX + 1) * (w / cols)
    const bh = (maxY - minY + 1) * (h / rows)
    const cx = (minX + (maxX - minX + 1) / 2) * (w / cols) - w / 2
    const cy = (minY + (maxY - minY + 1) / 2) * (h / rows) - h / 2
    return [Bodies.rectangle(cx, cy, bw, bh)]
  }
  return parts
}

const FallingCollage = ({ images }) => {
  const [ready, setReady] = useState(false)
  const [box, setBox] = useState({ w: 340, h: 220 })
  const metaRef = useRef({})
  const roRef = useRef(null)
  const elRefs = useRef([])
  const ranRef = useRef('')

  const srcs = useMemo(() => {
    const list = Array.isArray(images) ? images.filter(Boolean) : []
    const uniq = Array.from(new Set(list)).slice(0, 4)
    // Use same-origin proxy so pixel hitboxes can be traced reliably (CORS-safe).
    return uniq.map(src => {
      try {
        const u = new URL(
          src,
          typeof window !== 'undefined'
            ? window.location.origin
            : 'http://localhost'
        )
        if (
          u.hostname === 'cdn.hackclub.com' ||
          u.hostname === 'assets.hackclub.com' ||
          u.hostname === 'hc-cdn.hel1.your-objectstorage.com'
        ) {
          return '/api/proxy-image?url=' + encodeURIComponent(u.toString())
        }
      } catch {}
      return src
    })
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
    metaRef.current = {}
    setReady(false)
    ranRef.current = ''
  }, [images])

  const onBox = node => {
    if (!node || typeof ResizeObserver === 'undefined') return
    if (roRef.current) return
    const ro = new ResizeObserver(entries => {
      const r = entries[0] && entries[0].contentRect
      if (r && r.width)
        setBox(b =>
          Math.abs(b.w - r.width) < 1 && Math.abs(b.h - r.height) < 1
            ? b
            : { w: r.width, h: r.height }
        )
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

  const markReadyIfDone = () => {
    if (
      tiles.length > 0 &&
      Object.keys(metaRef.current).length === tiles.length
    ) {
      setReady(true)
    }
  }

  useEffect(() => {
    if (!ready || typeof window === 'undefined') return
    const runKey = srcs.join('|') + '|' + box.w + '|' + box.h
    if (ranRef.current === runKey) return
    ranRef.current = runKey

    let raf = 0
    let stopped = false
    let engine = null

    ;(async () => {
      const mod = await import('matter-js')
      if (stopped) return
      const Matter = mod.default || mod
      const W = box.w || 340
      const H = box.h || 220
      const Engine = Matter.Engine
      const Bodies = Matter.Bodies
      const Body = Matter.Body
      const Composite = Matter.Composite

      engine = Engine.create({ gravity: { x: 0, y: 1.2, scale: 0.001 } })
      engine.enableSleeping = true

      const bodies = tiles.map((t, i) => {
        const m = metaRef.current[t.i] || { aspect: 16 / 10, hit: null }
        const aspect = m.aspect || 16 / 10
        const w = t.w * W
        const h = w / aspect
        const x = t.left * W + w / 2
        const y = -h / 2 - 30 - i * (h * 0.7 + 30)

        const parts = buildCompoundParts(Matter, m.hit, w, h)
        const body = Body.create({
          parts,
          restitution: 0.08,
          friction: 0.8,
          frictionStatic: 0.9,
          frictionAir: 0.01,
          density: 0.002
        })

        // Offset between image center and compound-body center of mass.
        const cm = body.position
        const offset = { x: -cm.x, y: -cm.y }

        Body.setAngle(body, t.rot * 0.3)
        Body.setPosition(body, { x, y })
        Body.setAngularVelocity(body, 0)

        return { body, w, h, offset }
      })

      const floor = Bodies.rectangle(W / 2, H + 30, W + 120, 60, {
        isStatic: true,
        friction: 1
      })
      const wallL = Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true })
      const wallR = Bodies.rectangle(W + 30, H / 2, 60, H * 3, {
        isStatic: true
      })
      Composite.add(engine.world, [
        floor,
        wallL,
        wallR,
        ...bodies.map(b => b.body)
      ])

      const start = performance.now()
      const tick = now => {
        if (stopped) return
        Engine.update(engine, 1000 / 60)
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i]
          const el = elRefs.current[i]
          if (!el) continue
          const { x, y } = b.body.position
          const angle = b.body.angle
          // place image so its center aligns with body CM + rotated offset
          const cos = Math.cos(angle)
          const sin = Math.sin(angle)
          const ix = x + (b.offset.x * cos - b.offset.y * sin) - b.w / 2
          const iy = y + (b.offset.x * sin + b.offset.y * cos) - b.h / 2
          el.style.transform =
            'translate3d(' + ix + 'px,' + iy + 'px,0) rotate(' + angle + 'rad)'
          el.style.opacity = '0.96'
        }
        const settled =
          bodies.every(b => b.body.isSleeping) || now - start > 5500
        if (!settled) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    })()

    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      if (engine) {
        try {
          engine.enabled = false
        } catch {}
      }
    }
  }, [ready, tiles, box.w, box.h, srcs])

  const setMetaOnce = (i, value) => {
    if (metaRef.current[i]) return
    metaRef.current[i] = value
    markReadyIfDone()
  }

  const readHitbox = (n, aspect, i) => {
    try {
      const hit = imageHitbox(n, 24)
      setMetaOnce(i, { aspect, hit: hit || null })
      return
    } catch {}
    // Retry via offscreen CORS image if direct read was tainted.
    try {
      const probe = new window.Image()
      probe.crossOrigin = 'anonymous'
      probe.onload = () => {
        let hit = null
        try {
          hit = imageHitbox(probe, 24)
        } catch {}
        setMetaOnce(i, { aspect, hit: hit || null })
      }
      probe.onerror = () => setMetaOnce(i, { aspect, hit: null })
      probe.src = n.src
    } catch {
      setMetaOnce(i, { aspect, hit: null })
    }
  }

  const onImgLoad = (i, e) => {
    const n = e.currentTarget
    if (!n || !n.naturalWidth || !n.naturalHeight) {
      setMetaOnce(i, { aspect: 16 / 10, hit: null })
      return
    }
    readHitbox(n, n.naturalWidth / n.naturalHeight, i)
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
      {tiles.map((tile, idx) => (
        <Box
          key={tile.key}
          ref={el => {
            elRefs.current[idx] = el
          }}
          sx={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: tile.w * 100 + '%',
            maxWidth: '340px',
            transformOrigin: '50% 50%',
            transform: 'translate3d(-999px,-999px,0)',
            opacity: 0,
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
            onError={() => setMetaOnce(tile.i, { aspect: 16 / 10, hit: null })}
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
