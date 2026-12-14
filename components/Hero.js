import { Box, Flex, Heading, Text, Button } from 'theme-ui'
import Icon from '@hackclub/icons'

export default function Hero({ compact = false }) {
  return (
    <Box
      as="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        color: 'var(--cream)',
        bg: 'var(--red)',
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
          pt: compact ? ['48px', '64px'] : ['112px', '144px', '168px'],
          pb: compact ? ['48px', '64px'] : ['64px', '80px', '96px']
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
              color: 'var(--cream)'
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
            color: 'var(--cream)',
            fontSize: compact
              ? 'clamp(2.2rem, 4vw, 3.4rem)'
              : 'clamp(3.25rem, 10vw, 5.625rem)',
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
            fontSize: compact ? [2, 3] : [2, 3],
            lineHeight: 1.5,
            color: 'var(--cream)',
            maxWidth: '46ch'
          }}
        >
          Tools for hacking, learning, and leading.
        </Text>

        {!compact && (
          <Flex sx={{ mt: [4, 5], gap: 2, flexWrap: 'wrap' }}>
            <Button
              as="a"
              href="https://slack.hackclub.com/"
              target="_blank"
              rel="noopener"
              variant="heroPrimary"
            >
              Join the Slack
              <Icon
                glyph="slack"
                size={18}
                color="currentColor"
                style={{ marginLeft: 8 }}
              />
            </Button>
            <Button
              as="a"
              href="https://apply.hackclub.com"
              target="_blank"
              rel="noopener"
              variant="heroGhost"
            >
              Start Your Hack Club
            </Button>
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
    </Box>
  )
}
