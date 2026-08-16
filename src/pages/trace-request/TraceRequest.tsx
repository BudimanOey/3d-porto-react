import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './TraceRequest.css';
import { mountTrace, type Label, type TraceSceneNode } from '../../scenes/traceScene';
import { content, nodeColor, tokens } from '../../lib/tokens';

const { traceRequest } = content;

const traceNodes: TraceSceneNode[] = traceRequest.nodes.map((n) => ({
  id: n.id,
  label: n.label,
  tech: n.tech,
  pos: n.pos,
  color: nodeColor(n.color),
  stage: n.stage,
  shape: n.shape,
}));

const mono: React.CSSProperties = { fontFamily: "'JetBrains Mono', monospace" };

export default function TraceRequest() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [labels, setLabels] = useState<Label[]>([]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const handle = mountTrace(canvasRef.current, {
      accent: tokens.accent,
      flow: 1,
      density: 150,
      platformColor: nodeColor('DOCK'),
      nodes: traceNodes,
      requestEdges: traceRequest.requestEdges,
      platformEdges: traceRequest.platformEdges,
      cameraKeyframes: traceRequest.cameraKeyframes,
    });
    handle.onLabels(setLabels);

    let lastStateP = 0;
    const onScroll = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
      handle.setProgress(p);
      if (Math.abs(p - lastStateP) > 0.004) {
        lastStateP = p;
        setProgress(p);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      handle.dispose();
    };
  }, []);

  const stageCount = traceRequest.stages.length;
  const f = progress * (stageCount - 1);
  const pct = Math.round(progress * 100);
  const hintOpacity = progress < 0.03 ? 1 : 0;

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative', background: tokens.skyGradient, color: tokens.text.primary,
        fontFamily: "'Space Grotesk', Helvetica, sans-serif",
      }}
    >
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>
        <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: tokens.traceRequestVignette }} />

        <div
          style={{
            position: 'absolute', top: 22, left: 28, right: 28, display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', ...mono, fontSize: 12, letterSpacing: '0.14em',
            textTransform: 'uppercase', color: 'oklch(0.72 0.008 250)',
          }}
        >
          <span>{renderWordmark(traceRequest.wordmark, tokens.accent)}</span>
          <Link to={traceRequest.backLink.href} style={{ pointerEvents: 'auto' }}>{traceRequest.backLink.label}</Link>
        </div>

        {labels.map((l) => (
          <div
            key={l.id}
            style={{
              position: 'absolute', left: l.x, top: l.y, opacity: l.opacity, display: 'flex',
              alignItems: 'center', gap: 8, pointerEvents: 'none', transform: 'translateY(-50%)',
              willChange: 'left, top',
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 2, background: l.color, boxShadow: `0 0 0 4px ${l.color}30` }} />
            <span
              style={{
                ...mono, fontSize: 11, letterSpacing: '0.04em', color: tokens.text.primary,
                background: 'oklch(0.16 0.012 250 / 0.74)', backdropFilter: 'blur(6px)',
                padding: '4px 8px', border: '1px solid oklch(0.3 0.01 250)', borderRadius: 4, whiteSpace: 'nowrap',
              }}
            >
              {l.label} <span style={{ color: l.color }}>{l.tech}</span>
            </span>
          </div>
        ))}

        {traceRequest.stages.map((s, i) => {
          const d = Math.abs(f - i);
          const opacity = Math.max(0, 1 - d * 1.7);
          const shift = (f - i) * 26;
          return (
            <div
              key={s.title}
              style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: s.align, padding: '120px 8vw',
                opacity, transition: 'opacity 260ms ease', pointerEvents: 'none',
              }}
            >
              <div style={{ maxWidth: 440, transform: `translateY(${shift}px)`, transition: 'transform 400ms ease' }}>
                <div style={{ ...mono, fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase', color: tokens.accent, marginBottom: 16 }}>
                  {s.kicker}
                </div>
                <h2 style={{ fontSize: 'clamp(32px, 4.4vw, 58px)', lineHeight: 1.0, fontWeight: 500, letterSpacing: '-0.03em', margin: '0 0 18px', textWrap: 'balance' }}>
                  {s.title}
                </h2>
                <p style={{ fontSize: 16.5, lineHeight: 1.62, color: tokens.text.secondary, margin: 0, textWrap: 'pretty' }}>
                  {s.body}
                </p>
              </div>
            </div>
          );
        })}

        <div style={{ position: 'absolute', right: 30, top: '50%', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          {traceRequest.stages.map((s, i) => {
            const d = Math.abs(f - i);
            const on = d < 0.5 ? 1 : 0.22;
            const scale = d < 0.5 ? 1.5 : 1;
            return (
              <span
                key={s.title}
                style={{
                  width: 8, height: 8, borderRadius: 999, background: tokens.accent,
                  opacity: on, transform: `scale(${scale})`, transition: 'opacity 240ms ease, transform 240ms ease',
                }}
              />
            );
          })}
        </div>

        <div style={{ position: 'absolute', left: 28, bottom: 26, ...mono, fontSize: 11, letterSpacing: '0.1em', color: tokens.text.muted }}>
          {traceRequest.statusPrefix} · {pct}%
        </div>

        <div
          style={{
            position: 'absolute', left: '50%', bottom: 24, transform: 'translateX(-50%)', display: 'flex',
            flexDirection: 'column', alignItems: 'center', gap: 8, opacity: hintOpacity, transition: 'opacity 300ms ease',
            ...mono, fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: tokens.text.muted,
          }}
        >
          <span>{traceRequest.scrollHint}</span>
          <span className="scroll-hint-arrow" style={{ animation: 'bob 1.6s ease-in-out infinite' }}>↓</span>
        </div>
      </div>

      <div style={{ height: '560vh' }} />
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
