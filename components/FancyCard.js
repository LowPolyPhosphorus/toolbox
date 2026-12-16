import { Badge, Box, Flex, Heading, Image, Text } from 'theme-ui'
import Icon from '@hackclub/icons'

export default function FancyCard({
  item,
  sx = {},
  onMobile,
  onHover,
  onHoverLeave
}) {
  const {
    background: rawBackground,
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
    slack
  } = item

  const isUrl =
    rawBackground &&
    (rawBackground.startsWith('http') || rawBackground.startsWith('/'))
  const background = isUrl
    ? `url(${rawBackground}) center/cover no-repeat`
    : rawBackground
  const title = titleColor || '#ffffff'
  const descriptionText = descriptionColor || 'rgba(255,255,255,0.85)'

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
      <Box
        sx={{
          position: 'absolute',
          top: 3,
          right: 3,
          opacity: 0.55,
          display: 'flex'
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
            zIndex: 2,
            pointerEvents: 'none'
          }}
        >
          Upcoming
        </Box>
      )}

      <Box sx={{ position: 'relative', zIndex: 1, mb: 3 }}>
        {img ? (
          <Image
            src={img}
            alt=""
            sx={{
              width: ['52px', '60px'],
              height: ['52px', '60px'],
              objectFit: 'contain',
              ...imgSx
            }}
          />
        ) : icon ? (
          <Icon glyph={icon} size={52} color={title} />
        ) : null}
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1 }}>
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
