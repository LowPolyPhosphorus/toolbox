import { Box, Flex, Heading, Text, Badge } from 'theme-ui'
import Icon from '@hackclub/icons'
import { useRouter } from 'next/router'
import { buildRoute } from '../lib/utils'

const outerSx = sx => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  bg: 'surface',
  border: '1px solid',
  borderColor: 'border',
  borderRadius: 'var(--radius-card)',
  boxShadow: 'var(--shadow-card)',
  overflow: 'hidden',
  position: 'relative',
  textDecoration: 'none',
  p: 0,
  transition: `transform var(--duration-medium) var(--ease-playful), box-shadow var(--duration-medium) var(--ease-playful), border-color var(--duration-base) ease`,
  ':hover,:focus': {
    transform: 'translateY(-4px)',
    borderColor: 'var(--red)',
    boxShadow: 'var(--shadow-raised)'
  },
  ...sx
})

function CardBody({ item }) {
  return (
    <Flex
      sx={{
        p: [3, 3],
        flexDirection: 'column',
        height: '100%',
        minHeight: 0
      }}
    >
      {item.upcoming && (
        <Box
          sx={{
            position: 'absolute',
            top: 14,
            right: -34,
            bg: 'var(--hc-yellow)',
            color: '#1f2d3d',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            px: '40px',
            py: '6px',
            transform: 'rotate(35deg)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            zIndex: 2,
            pointerEvents: 'none'
          }}
        >
          Upcoming
        </Box>
      )}
      <Flex
        sx={{
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          mb: 3
        }}
      >
        <Flex
          sx={{
            alignItems: 'center',
            justifyContent: 'center',
            bg: item.color,
            color: '#ffffff',
            width: 44,
            height: 44,
            borderRadius: '12px',
            flexShrink: 0
          }}
        >
          {item.icon && (
            <Icon glyph={item.icon} size={26} color="currentColor" />
          )}
        </Flex>
        <Box sx={{ color: 'muted', opacity: 0.55, pt: 1 }}>
          <Icon
            glyph={item.external ? 'external' : 'link'}
            size={20}
            color="currentColor"
          />
        </Box>
      </Flex>

      <Heading
        as="h3"
        sx={{
          fontFamily: 'body',
          fontSize: '20px',
          lineHeight: 1.2,
          letterSpacing: '-0.01em',
          fontWeight: 600,
          mb: 2
        }}
      >
        {item.name}
      </Heading>

      <Text
        as="p"
        sx={{
          fontSize: '16px',
          lineHeight: 1.55,
          color: 'muted',
          flexGrow: 1,
          mb: 0
        }}
      >
        {item.description}
      </Text>

      {(item.current || item.category) && (
        <Flex sx={{ flexWrap: 'wrap', gap: 1, mt: 3 }}>
          {item.current && (
            <Badge
              sx={{
                bg: 'text',
                color: 'background',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: 'circle',
                px: 2,
                py: '3px'
              }}
            >
              #current
            </Badge>
          )}
          {item.category && (
            <Badge
              sx={{
                bg: item.color,
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 600,
                borderRadius: 'circle',
                px: 2,
                py: '3px',
                textShadow: '0 1px 1px rgba(0,0,0,0.15)'
              }}
            >
              #{item.category.toLowerCase()}
            </Badge>
          )}
        </Flex>
      )}

      {item.slack && (
        <Box sx={{ mt: 2 }}>
          <Text
            as="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              fontSize: 1,
              color: 'muted'
            }}
          >
            <Icon glyph="slack" size={14} color="currentColor" />
            {`#${item.slack.name}`}
          </Text>
        </Box>
      )}
    </Flex>
  )
}

export function InternalCard({
  item,
  onMobile,
  onHover,
  onHoverLeave,
  categories,
  query,
  sx = {}
}) {
  const router = useRouter()
  return (
    <Box
      as="a"
      onClick={() =>
        router.push(
          buildRoute({
            route: item.url,
            categories,
            query
          }),
          undefined,
          {
            scroll: false
          }
        )
      }
      className={`plausible-event-name=${item.name.replace(' ', '-')}`}
      sx={outerSx(sx)}
      onMouseEnter={onHover}
      onMouseLeave={onHoverLeave}
    >
      <CardBody item={item} />
    </Box>
  )
}

export function ExternalCard({
  item,
  onMobile,
  onHover,
  onHoverLeave,
  sx = {}
}) {
  return (
    <Box
      as="a"
      href={item.url}
      target={item.external ? '_blank' : undefined}
      rel={item.external ? 'noopener' : undefined}
      className={`plausible-event-name=${item.name.replace(' ', '-')}`}
      sx={outerSx(sx)}
      onMouseEnter={onHover}
      onMouseLeave={onHoverLeave}
    >
      <CardBody item={item} />
    </Box>
  )
}

export default function InfoCard(props) {
  if (props.item.external) return <ExternalCard {...props} />
  else return <InternalCard {...props} />
}
