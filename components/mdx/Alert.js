import React from 'react'

export default function Alert({ children }) {
  return (
    <React.Fragment>
      <style jsx>{`
        .hc-alert {
          background: rgba(241, 196, 15, 0.14);
          border: 1px solid rgba(241, 196, 15, 0.45);
          padding: 12px 16px;
          border-radius: 12px;
          color: var(--foreground);
          margin: 1.25rem 0;
        }
        .hc-alert :global(a) {
          color: var(--red-text);
          font-weight: 600;
        }
        .hc-alert :global(p) {
          margin: 0;
        }
      `}</style>
      <div className="hc-alert">{children}</div>
    </React.Fragment>
  )
}
