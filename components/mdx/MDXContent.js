import Code from './Code'
import Alert from './Alert'
import styled from '@emotion/styled'
import { MDXRemote } from 'next-mdx-remote'
import { Box, Link, BaseStyles } from 'theme-ui'
import { buildRoute } from '../../lib/utils'

const components = {
  Code,
  Alert,
  a: children => <a {...children} target="_blank" rel="noopener" />
}

export const Styled = styled(BaseStyles)`
  font-size: 1.15rem;
  line-height: 1.7;
  color: var(--foreground);
  font-family: inherit;

  > :first-of-type {
    margin-top: 0;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: var(--foreground);
    font-family: var(--font-display);
    font-weight: 400;
    letter-spacing: -0.02em;
    line-height: 1.12;
    margin-top: 2rem;
    margin-bottom: 0.75rem;
  }

  h1 {
    font-size: 2.25rem;
  }

  h2 {
    font-size: 1.6rem;
    padding-bottom: 0.4rem;
    border-bottom: 1px solid var(--border);
  }

  h3 {
    font-size: 1.3rem;
  }

  p,
  ul,
  ol {
    margin-top: 0;
    margin-bottom: 1.1rem;
  }

  li {
    margin: 0.35rem 0;
  }

  a {
    color: var(--red-text);
    font-weight: 500;
    text-decoration: underline;
    text-underline-offset: 2px;
    text-decoration-thickness: 1px;
  }

  a:hover {
    text-decoration-style: wavy;
  }

  strong {
    font-weight: 700;
  }

  img {
    border-radius: 12px;
    border: 1px solid var(--border);
  }

  blockquote {
    border-left: 4px solid var(--red);
    margin: 1.5rem 0;
    padding: 0.5rem 1rem;
    color: var(--muted);
    background: var(--surface);
    border-radius: 0 12px 12px 0;
  }

  code {
    font-family: 'SF Mono', 'Roboto Mono', Menlo, Consolas, monospace;
    font-size: 0.875em;
    color: var(--red-text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 0.15em 0.4em;
  }

  pre {
    background: var(--surface) !important;
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 1rem;
    overflow: auto;
  }

  pre code {
    color: var(--foreground);
    background: transparent;
    border: 0;
    padding: 0;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 1.5rem 0;
  }

  th,
  td {
    text-align: left;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid var(--border);
  }

  th {
    font-weight: 700;
  }

  hr {
    border: 0;
    border-bottom: 1px solid var(--border);
    margin: 2rem 0;
  }

  @media print {
    font-size: 1rem;
    color: #000000;

    a {
      color: #000000;
    }
    a::after {
      content: ' (' attr(href) ') ';
    }
  }
`

export default function MDXContent({ source, categories, query }) {
  return (
    <Box sx={{ mt: [0, 1] }}>
      <Link
        id="start"
        href={buildRoute({ route: '/', categories, query })}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 2,
          cursor: 'pointer',
          fontSize: 1,
          fontWeight: 600,
          color: 'muted',
          textDecoration: 'none',
          bg: 'surface',
          border: '1px solid',
          borderColor: 'border',
          borderRadius: 'circle',
          px: 3,
          py: 2,
          transition: 'color .15s, border-color .15s, background .15s',
          ':hover': {
            color: 'var(--red-text)',
            borderColor: 'var(--red)'
          }
        }}
      >
        <Box as="span" aria-hidden="true">
          &larr;
        </Box>
        Back to Toolbox
      </Link>
      <Styled as="article" sx={{ mt: 4 }}>
        <MDXRemote {...source} components={components} />
      </Styled>
    </Box>
  )
}
