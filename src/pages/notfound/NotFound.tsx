import { Link, useLocation } from 'react-router-dom';

import './NotFound.css';
import { content, nodeColor, tokens } from '../../lib/tokens';

const { traceRequest, identity } = content;

const mono: React.CSSProperties = { fontFamily: "'JetBrains Mono', monospace" };

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        background: tokens.skyGradient,
        color: tokens.text.primary,
        fontFamily: "'Space Grotesk', Helvetica, sans-serif",
      }}
    >
      <div className="notfound-grid" />
      <div
        className="notfound-scanline"
        style={{ background: `linear-gradient(180deg, transparent, ${tokens.accent}55, transparent)` }}
      />

      <div
        style={{
          position: 'absolute', top: 22, left: 28, right: 28, display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', ...mono, fontSize: 12, letterSpacing: '0.14em',
          textTransform: 'uppercase', color: 'oklch(0.72 0.008 250)',
        }}
      >
        <span>{renderWordmark(traceRequest.wordmark, tokens.accent)}</span>
        <Link to="/">← home</Link>
      </div>

      <div style={{ position: 'relative', width: 'min(480px, 88vw)', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ ...mono, fontSize: 13, letterSpacing: '0.03em', color: 'oklch(0.85 0.008 250)', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          <span style={{ color: 'oklch(0.58 0.008 250)' }}>$</span>
          &nbsp;./gateway --route="{pathname}"
          <span className="notfound-cursor" style={{ background: tokens.accent }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'gateway', detail: 'reached', tint: 'COOL' as const },
            { label: 'routing table', detail: 'checked', tint: 'DOCK' as const },
            { label: 'upstream', detail: 'no match', tint: 'WARM' as const },
          ].map((l) => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', fontSize: 12 }}>
              <span
                style={{
                  width: 6, height: 6, borderRadius: 999, flex: 'none', marginRight: 10,
                  background: nodeColor(l.tint), boxShadow: `0 0 0 4px ${nodeColor(l.tint)}30`,
                }}
              />
              <span style={{ ...mono, color: 'oklch(0.75 0.008 250)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: 11.5 }}>
                {l.label}
              </span>
              <span style={{ flex: 1, borderBottom: '1px dotted oklch(1 0 0 / 0.16)', margin: '0 10px', transform: 'translateY(-4px)' }} />
              <span style={{ ...mono, color: nodeColor(l.tint), whiteSpace: 'nowrap', fontSize: 11.5, letterSpacing: '0.02em' }}>
                {l.detail}
              </span>
            </div>
          ))}
        </div>

        <div style={{ ...mono, marginTop: 4, fontSize: 12, letterSpacing: '0.06em', color: nodeColor('WARM') }}>
          HTTP/1.1 404 Not Found
        </div>

        <h1
          style={{
            fontSize: 'clamp(28px, 4vw, 40px)', lineHeight: 1.08, fontWeight: 500,
            letterSpacing: '-0.03em', margin: '6px 0 0', textWrap: 'balance',
          }}
        >
          This route isn't mapped to anything.
        </h1>

        <div style={{ ...mono, marginTop: 4, fontSize: 12, letterSpacing: '0.06em', color: 'oklch(0.75 0.008 250)' }}>
          Check the URL or return to the <Link to="/" style={{ color: tokens.accent }}>Home Page</Link>.
        </div>

        <div style={{ ...mono, marginTop: 10, fontSize: 11, letterSpacing: '0.06em', color: tokens.text.muted }}>
          {identity.name.toLowerCase().replace(' ', '.')} · route lookup failed
        </div>
      </div>
    </div>
  );
}

function renderWordmark(wordmark: string, accent: string) {
  const dot = wordmark.indexOf('.');
  if (dot === -1) return wordmark;
  return (
    <>
      {wordmark.slice(0, dot)}
      <span style={{ color: accent }}>{wordmark.slice(dot)}</span>
    </>
  );
}
