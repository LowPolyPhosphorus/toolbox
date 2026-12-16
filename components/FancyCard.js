import { Badge, Box, Heading, Image, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import { useEffect, useMemo, useState } from 'react'

// Precomputed "dumped bucket" pile: each image drops once from above the card
// and lands in a deterministic pile. No z-index/3D tricks: DOM order means
// later pieces land on top. Positions are precomputed so pieces stack (real
// pile), not behind each other.
const FALLING_PATH = [
  {
    left: '6%',
    w: '58%',
    rotate: -10,
    drop: -360,
    land: -10,
    x: -8,
    delay: 0.0
  },
  {
    left: '34%',
    w: '54%',
    rotate: 8,
    drop: -390,
    land: -4,
    x: 10,
    delay: 0.16
  },
  {
    left: '10%',
    w: '56%',
    rotate: -4,
    drop: -430,
    land: 22,
    x: -6,
    delay: 0.32
  },
  {
    left: '38%',
    w: '52%',
    rotate: 12,
    drop: -470,
    land: 38,
    x: 12,
    delay: 0.48
  },
  {
    left: '4%',
    w: '54%',
    rotate: -13,
    drop: -510,
    land: 62,
    x: -10,
    delay: 0.64
  },
  { left: '32%', w: '56%', rotate: 5, drop: -550, land: 78, x: 8, delay: 0.8 },
  {
    left: '14%',
    w: '52%',
    rotate: -7,
    drop: -590,
    land: 102,
    x: -4,
    delay: 0.96
  },
  {
    left: '26%',
    w: '54%',
    rotate: 10,
    drop: -630,
    land: 122,
    x: 6,
    delay: 1.12
  }
]

const FallingCollage = ({ images }) => {
  const tiles = useMemo(() => {
    if (!Array.isArray(images) || images.length === 0) return []
    return FALLING_PATH.map((pos, i) => ({
      ...pos,
      src: images[i % images.length],
      key: `cad-${i}`
    }))
  }, [images])

  return (
    <Box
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
              'translate3d(var(--x), var(--drop), 0) rotate(calc(var(--rot) * 0.4))',
            opacity: 0
          },
          '8%': { opacity: 0.96 },
          '100%': {
            transform: 'translate3d(0px, 0px, 0) rotate(var(--rot))',
            opacity: 0.96
          }
        }
      }}
    >
      {tiles.map(tile => (
        <Box
          key={tile.key}
          sx={{
            position: 'absolute',
            left: tile.left,
            bottom: tile.land,
            width: tile.w,
            maxWidth: '320px',
            transformOrigin: '50% 80%',
            '--drop': `${tile.drop}px`,
            '--rot': `${tile.rotate}deg`,
            '--x': `${tile.x}px`,
            animation: 'cad-drop 0.75s cubic-bezier(.2,.85,.25,1) forwards',
            animationDelay: `${tile.delay}s`,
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
