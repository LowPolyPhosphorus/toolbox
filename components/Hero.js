import { Box, Flex, Heading, Text } from 'theme-ui'
import Icon from '@hackclub/icons'
import Wave from './Wave'

export default function Hero({ compact = false }) {
  return (
    <Box
      as="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: 'var(--hc-cream)',
        bg: 'var(--hc-red)',
        backgroundImage:
          'radial-gradient(circle at 82% 18%, rgba(255,246,235,0.16), transparent 42%), radial-gradient(circle at 8% 92%, rgba(0,0,0,0.14), transparent 48%)'
      }}
    >
      <Box
        sx={{
          position: 'relative',
          zIndex: 2,
          maxWidth: 'var(--max-width)',
          mx: 'auto',
          px: 'var(--gutter)',
          pt: compact ? ['56px', '72px'] : ['112px', '144px', '168px'],
          pb: compact ? ['72px', '96px', '120px'] : ['96px', '128px', '170px']
        }}
      >
        <Flex sx={{ alignItems: 'center', gap: 2, mb: [3, 4] }}>
          <Box
            as="img"
            src="https://assets.hackclub.com/icon-rounded.svg"
            alt=""
            aria-hidden="true"
            sx={{ width: [26, 30], height: [26, 30] }}
          />
          <Text
            sx={{
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '0.26em',
              textTransform: 'uppercase',
              color: 'var(--hc-cream)'
            }}
          >
            Hack Club
          </Text>
        </Flex>

        <Heading
          as={compact ? 'p' : 'h1'}
          sx={{
            fontFamily: 'heading',
            fontWeight: 400,
            color: 'var(--hc-cream)',
            fontSize: compact
              ? 'clamp(2.2rem, 4vw, 3.4rem)'
              : 'clamp(3.25rem, 12vw, 5.625rem)',
            lineHeight: 0.92,
            letterSpacing: '-0.02em',
            maxWidth: '14ch'
          }}
        >
          Toolbox
        </Heading>

        <Text
          as="p"
          sx={{
            mt: [3, 4],
            mb: 0,
            fontSize: compact ? [2, 3] : ['18px', '20px'],
            lineHeight: 1.5,
            color: 'var(--hc-cream)',
            maxWidth: '46ch'
          }}
        >
          Tools for hacking, learning, and leading.
        </Text>

        {!compact && (
          <Flex sx={{ mt: [4, 5], gap: 3, flexWrap: 'wrap' }}>
            <a
              className="hc-button hc-button--cream"
              href="https://slack.hackclub.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Join the Slack
              <Icon glyph="slack" size={20} color="currentColor" />
            </a>
            <a
              className="hc-button hc-button--ghost-light"
              href="https://apply.hackclub.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Start Your Hack Club
            </a>
          </Flex>
        )}
      </Box>

      {!compact && (
        <Box
          as="img"
          src="/cards/flag-orpheus-top.svg"
          alt=""
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 0,
            left: ['16px', '24px', '36px'],
            width: ['96px', '164px', '208px'],
            maxWidth: 'none',
            zIndex: 1,
            pointerEvents: 'none',
            userSelect: 'none'
          }}
        />
      )}

      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '-2px',
          zIndex: 3,
          lineHeight: 0,
          pointerEvents: 'none'
        }}
      >
        <Wave fill="var(--hc-background)" />
      </Box>
    </Box>
  )
}
