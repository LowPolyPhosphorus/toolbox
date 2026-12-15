import { Box } from 'theme-ui'

/**
 * Decorative wave divider from the Hack Club design system.
 * Give it the colour of the section it leads into via `fill`.
 */
export default function Wave({
  fill = 'var(--hc-background)',
  flip = false,
  line = false,
  sx = {}
}) {
  const crest = 'M0 56C180 56 260 12 440 12S700 60 920 60S1240 24 1440 36'

  return (
    <Box
      as="div"
      aria-hidden="true"
      className={`hc-wave${flip ? ' hc-wave--flip' : ''}`}
      sx={{ color: fill, ...sx }}
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={`${crest}V80H0Z`} fill="currentColor" />
        {line && <path className="hc-wave-line" d={crest} />}
      </svg>
    </Box>
  )
}
