import { Box } from 'theme-ui'

/**
 * Renders the Hack Club club map inside a framed, responsive card.
 * The map itself is a hosted iframe (hackclub.github.io/map).
 */
export default function Map() {
  return (
    <Box
      sx={{
        position: 'relative',
        height: ['320px', '400px', '440px'],
        borderRadius: '20px',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'border',
        bg: 'surface',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)'
      }}
    >
      <Box
        as="iframe"
        src="https://hackclub.github.io/map/"
        title="Map of Hack Clubs around the world"
        loading="lazy"
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block'
        }}
      />
    </Box>
  )
}
