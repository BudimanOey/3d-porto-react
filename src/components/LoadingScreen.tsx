import { useEffect, useRef, useState } from 'react';

import './LoadingScreen.css';
import { nodeColor, tokens } from '../lib/tokens';

interface BootLine {
  label: string;
  detail: string;
  tint: keyof typeof tokens.nodeColors;
}

const BOOT_LINES: BootLine[] = [
  { label: 'gateway', detail: 'routing table loaded', tint: 'DOCK' },
  { label: 'auth', detail: 'healthy', tint: 'COOL' },
  { label: 'orders', detail: 'healthy', tint: 'COOL' },
  { label: 'billing', detail: 'healthy', tint: 'WARM' },
  { label: 'search', detail: 'healthy', tint: 'COOL' },
  { label: 'postgres', detail: 'connected', tint: 'PALE' },
  { label: 'redis', detail: 'connected', tint: 'PALE' },
  { label: 'rabbitmq', detail: 'connected', tint: 'PALE' },
  { label: 'scene', detail: 'mounted', tint: 'DOCK' },
];

const mono: React.CSSProperties = { fontFamily: "'JetBrains Mono', monospace" };

export default function LoadingScreen({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(0);
  const [exiting, setExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  ).current;

  useEffect(() => {
    let cancelled = false;

    if (reducedMotion) {
      setVisible(BOOT_LINES.length);
      const t = setTimeout(() => { if (!cancelled) setExiting(true); }, 240);
      return () => { cancelled = true; clearTimeout(t); };
    }

    let i = 0;
    const step = () => {
      if (cancelled) return;
      i += 1;
      setVisible(i);
      if (i < BOOT_LINES.length) {
        setTimeout(step, 120 + Math.random() * 110);
      } else {
        setTimeout(() => { if (!cancelled) setExiting(true); }, 420);
      }
    };
    const kickoff = setTimeout(step, 260);
    return () => { cancelled = true; clearTimeout(kickoff); };
  }, [reducedMotion]);

  useEffect(() => {
    if (!exiting) return;
    const el = overlayRef.current;
    const fallback = setTimeout(onDone, reducedMotion ? 320 : 900);
    if (!el) return () => clearTimeout(fallback);
    const onEnd = (e: TransitionEvent) => {
      if (e.propertyName === 'opacity') {
        clearTimeout(fallback);
        onDone();
      }
    };
    el.addEventListener('transitionend', onEnd);
    return () => { el.removeEventListener('transitionend', onEnd); clearTimeout(fallback); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exiting]);

  const pct = Math.round((visible / BOOT_LINES.length) * 100);

  return (
    <div
      ref={overlayRef}
      className={`loading-overlay${exiting ? ' loading-overlay--exit' : ''}`}
      style={{ background: tokens.skyGradient }}
      aria-hidden="true"
    >
      <div className="loading-grid" />
      <div
        className="loading-scanline"
        style={{ background: `linear-gradient(180deg, transparent, ${tokens.accent}55, transparent)` }}
      />

      <div className="loading-panel">
        <div className="loading-header" style={mono}>
          <span className="loading-prompt">$</span>
          &nbsp;./boot --target=budiman.dev
          <span className="loading-cursor" style={{ background: tokens.accent }} />
        </div>

        <div className="loading-lines">
          {BOOT_LINES.map((l, i) => (
            <div
              key={l.label}
              className="loading-line"
              style={{ opacity: i < visible ? 1 : 0, transform: i < visible ? 'translateY(0)' : 'translateY(4px)' }}
            >
              <span
                className="loading-dot"
                style={{ background: nodeColor(l.tint), boxShadow: `0 0 0 4px ${nodeColor(l.tint)}30` }}
              />
              <span className="loading-line-label" style={mono}>{l.label}</span>
              <span className="loading-line-fill" />
              <span className="loading-line-detail" style={{ ...mono, color: nodeColor(l.tint) }}>{l.detail}</span>
            </div>
          ))}
        </div>

        <div className="loading-progress-row">
          <div className="loading-progress-track">
            <div
              className="loading-progress-fill"
              style={{ width: `${pct}%`, background: tokens.accent, boxShadow: `0 0 12px ${tokens.accent}` }}
            />
          </div>
          <span className="loading-progress-pct" style={mono}>{pct}%</span>
        </div>
      </div>
    </div>
  );
}
