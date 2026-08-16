import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import "./Home.css";
import { content, nodeColor, tokens } from "../../lib/tokens";
import { mountHero } from "../../scenes/heroScene";
import LoadingScreen from "../../components/LoadingScreen";

const { identity, home } = content;
const { hero, work, stack, path, contact } = home;

const mono: React.CSSProperties = { fontFamily: "'JetBrains Mono', monospace" };

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canvasRef.current) return;
    const handle = mountHero(canvasRef.current, {
      accent: tokens.accent,
      flow: 1,
    });
    return () => handle.dispose();
  }, []);

  useEffect(() => {
    if (!loading) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [loading]);

  return (
    <>
      {loading && <LoadingScreen onDone={() => setLoading(false)} />}
      <div
        className="home-reveal"
        style={{
          background: tokens.skyGradient,
          color: tokens.text.primary,
          fontFamily: "'Space Grotesk', Helvetica, sans-serif",
          minHeight: "100vh",
          opacity: loading ? 0 : 1,
        }}
      >
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            rowGap: 10,
            gap: "clamp(12px, 4vw, 24px)",
            padding: "14px clamp(18px, 5vw, 44px)",
            backdropFilter: "blur(14px)",
            background: "oklch(0.12 0.014 258 / 0.72)",
            borderBottom: `1px solid ${tokens.surface.hairline}`,
          }}
        >
          <a
            href="#top"
            style={{
              ...mono,
              fontSize: 13,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: tokens.text.primary,
            }}
          >
            {identity.name}
            <span style={{ color: tokens.accent }}>.</span>
          </a>
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "clamp(14px, 3vw, 26px)",
              ...mono,
              fontSize: 12,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            <a href="#work" className="nav-link">
              work
            </a>
            <a href="#stack" className="nav-link">
              stack
            </a>
            <a href="#path" className="nav-link">
              path
            </a>
            <Link
              to="/trace-request"
              className="trace-request-pill"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                border: "1px solid",
                borderRadius: 999,
                color: "oklch(0.9 0.006 250)",
              }}
            >
              trace ↗
            </Link>
          </nav>
        </header>

        <section
          id="top"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(420px, 100%), 1fr))",
            gap: "clamp(32px, 5vw, 48px)",
            alignItems: "center",
            padding:
              "clamp(48px, 10vw, 76px) clamp(20px, 5vw, 44px) clamp(56px, 10vw, 92px)",
            minHeight: "84vh",
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div
              style={{
                ...mono,
                fontSize: 12,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: tokens.accent,
                marginBottom: 22,
              }}
            >
              {identity.role} · {identity.location}
            </div>
            <h1
              style={{
                fontSize: "clamp(46px, 5.6vw, 88px)",
                lineHeight: 0.94,
                fontWeight: 500,
                letterSpacing: "-0.038em",
                margin: "0 0 24px",
                textWrap: "balance",
              }}
            >
              {renderAccentHeadline(
                hero.headline,
                hero.headlineAccentWord,
                tokens.text.link,
              )}
            </h1>
            <p
              style={{
                fontSize: 18.5,
                lineHeight: 1.6,
                color: tokens.text.secondary,
                margin: "0 0 34px",
                maxWidth: "50ch",
                textWrap: "pretty",
              }}
            >
              {hero.sub}
            </p>
            <div
              style={{
                display: "flex",
                gap: 13,
                flexWrap: "wrap",
                marginBottom: 44,
              }}
            >
              <Link
                to={hero.primaryCta.href}
                className="cta-primary"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "15px 26px",
                  borderRadius: 999,
                  color: "oklch(0.12 0.014 258)",
                  fontSize: 14.5,
                  fontWeight: 500,
                }}
              >
                {hero.primaryCta.label}
              </Link>
              <a
                href={hero.secondaryCta.href}
                className="cta-secondary"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "15px 26px",
                  borderRadius: 999,
                  border: "1px solid",
                  color: "oklch(0.9 0.006 250)",
                  fontSize: 14.5,
                }}
              >
                {hero.secondaryCta.label}
              </a>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(88px, max-content))",
                gap: "clamp(20px, 4vw, 40px)",
              }}
            >
              {hero.proof.map((m) => (
                <div key={m.k}>
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 500,
                      letterSpacing: "-0.02em",
                      color: tokens.text.primary,
                    }}
                  >
                    {m.v}
                  </div>
                  <div
                    style={{
                      ...mono,
                      fontSize: 11,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: tokens.text.muted,
                      marginTop: 5,
                    }}
                  >
                    {m.k}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              position: "relative",
              height: "60vh",
              minHeight: "clamp(280px, 60vw, 420px)",
            }}
          >
            <canvas
              ref={canvasRef}
              style={{ display: "block", width: "100%", height: "100%" }}
            />
            <Link
              to="/trace-request"
              className="caption-link"
              style={{
                position: "absolute",
                left: "50%",
                bottom: 8,
                transform: "translateX(-50%)",
                ...mono,
                fontSize: 11,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              {hero.canvasCaption}
            </Link>
          </div>
        </section>

        <section
          id="work"
          style={{
            padding: "clamp(56px, 9vw, 82px) clamp(20px, 5vw, 44px)",
            borderTop: `1px solid ${tokens.surface.hairline}`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 40,
            }}
          >
            <h2
              style={{
                fontSize: "clamp(28px, 4vw, 36px)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
                margin: 0,
              }}
            >
              {work.heading}
            </h2>
            <span
              style={{
                ...mono,
                fontSize: 11.5,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: tokens.text.muted,
              }}
            >
              {work.note}
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(330px, 100%), 1fr))",
              gap: 1,
            }}
          >
            {work.items.map((w) => {
              const tint = nodeColor(w.tint);
              return (
                <article
                  key={w.num}
                  className="work-card"
                  style={{
                    outline: `1px solid ${tokens.surface.hairline}`,
                    padding: "30px 28px 26px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <span
                      style={{
                        ...mono,
                        fontSize: 11,
                        letterSpacing: "0.16em",
                        color: tokens.text.muted,
                      }}
                    >
                      {w.num}
                    </span>
                    <span
                      style={{
                        ...mono,
                        fontSize: 10.5,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: tint,
                      }}
                    >
                      {w.kind}
                    </span>
                  </div>
                  <h3
                    style={{
                      fontSize: 22.5,
                      fontWeight: 500,
                      letterSpacing: "-0.015em",
                      margin: 0,
                      color: "oklch(0.95 0.006 250)",
                    }}
                  >
                    {w.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 14.8,
                      lineHeight: 1.62,
                      color: tokens.text.secondary,
                      margin: 0,
                      textWrap: "pretty",
                    }}
                  >
                    {w.body}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                      background: tokens.surface.hairline,
                      border: `1px solid ${tokens.surface.hairline}`,
                      marginTop: "auto",
                    }}
                  >
                    {w.metrics.map((m) => (
                      <div
                        key={m.k}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          background: tokens.surface.cardInner,
                          padding: "10px 12px",
                          ...mono,
                          fontSize: 11.5,
                        }}
                      >
                        <span style={{ color: "oklch(0.68 0.008 250)" }}>
                          {m.k}
                        </span>
                        <span style={{ color: tint }}>{m.v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {w.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          ...mono,
                          fontSize: 10.5,
                          padding: "4px 8px",
                          border: `1px solid ${tokens.surface.chipBorder}`,
                          borderRadius: 3,
                          color: "oklch(0.72 0.008 250)",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section
          id="stack"
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(360px, 100%), 1fr))",
            gap: "clamp(32px, 6vw, 60px)",
            padding: "clamp(56px, 9vw, 82px) clamp(20px, 5vw, 44px)",
            borderTop: `1px solid ${tokens.surface.hairline}`,
          }}
        >
          <div>
            <h2
              style={{
                fontSize: "clamp(28px, 4vw, 36px)",
                fontWeight: 500,
                letterSpacing: "-0.025em",
                margin: "0 0 16px",
              }}
            >
              {stack.heading}
            </h2>
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.62,
                color: tokens.text.secondary,
                margin: "0 0 22px",
                maxWidth: "36ch",
                textWrap: "pretty",
              }}
            >
              {stack.body}
            </p>
            <Link
              to={stack.link.href}
              style={{
                ...mono,
                fontSize: 12,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              {stack.link.label}
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            {stack.tiers.map((g) => (
              <div key={g.label}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 2,
                      background: nodeColor(g.tint),
                    }}
                  />
                  <span
                    style={{
                      ...mono,
                      fontSize: 11,
                      letterSpacing: "0.16em",
                      textTransform: "uppercase",
                      color: "oklch(0.7 0.008 250)",
                    }}
                  >
                    {g.label}
                  </span>
                  <span
                    style={{
                      flex: 1,
                      height: 1,
                      background: tokens.surface.hairline,
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {g.items.map((s) => (
                    <span
                      key={s}
                      style={{
                        ...mono,
                        fontSize: 12.5,
                        padding: "9px 14px",
                        border: `1px solid ${tokens.surface.chipBorder}`,
                        borderRadius: 4,
                        color: "oklch(0.9 0.006 250)",
                        background: "oklch(0.165 0.014 256)",
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="path"
          style={{
            padding: "clamp(56px, 9vw, 82px) clamp(20px, 5vw, 44px)",
            borderTop: `1px solid ${tokens.surface.hairline}`,
          }}
        >
          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 36px)",
              fontWeight: 500,
              letterSpacing: "-0.025em",
              margin: "0 0 40px",
            }}
          >
            {path.heading}
          </h2>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {path.items.map((p) => (
              <div
                key={p.title}
                style={{
                  display: "grid",
                  gridTemplateColumns: "clamp(64px, 16vw, 130px) 22px 1fr",
                  gap: "clamp(12px, 3vw, 22px)",
                  alignItems: "start",
                  padding: "22px 0",
                  borderTop: "1px solid oklch(0.22 0.012 255)",
                }}
              >
                <span
                  style={{
                    ...mono,
                    fontSize: "clamp(11px, 2vw, 12.5px)",
                    letterSpacing: "0.06em",
                    color: tokens.text.muted,
                    paddingTop: 3,
                  }}
                >
                  {p.when}
                </span>
                <span
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    paddingTop: 7,
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 999,
                      background: nodeColor(p.tint),
                      boxShadow: "0 0 0 4px oklch(0.75 0.13 240 / 0.1)",
                    }}
                  />
                </span>
                <div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "baseline",
                      gap: 10,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 19,
                        fontWeight: 500,
                        letterSpacing: "-0.01em",
                        color: "oklch(0.95 0.006 250)",
                      }}
                    >
                      {p.title}
                    </span>
                    <span
                      style={{
                        ...mono,
                        fontSize: 11.5,
                        color: tokens.text.muted,
                      }}
                    >
                      {p.org}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: 14.8,
                      lineHeight: 1.6,
                      color: tokens.text.secondary,
                      margin: 0,
                      maxWidth: "62ch",
                      textWrap: "pretty",
                    }}
                  >
                    {p.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="contact"
          style={{
            padding: "clamp(64px, 10vw, 96px) clamp(20px, 5vw, 44px) 40px",
            borderTop: `1px solid ${tokens.surface.hairline}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 24,
          }}
        >
          <div
            style={{
              ...mono,
              fontSize: 12,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: tokens.accent,
            }}
          >
            {contact.kicker}
          </div>
          <h2
            style={{
              fontSize: "clamp(34px, 4.4vw, 60px)",
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.02,
              margin: 0,
              maxWidth: "19ch",
              textWrap: "balance",
            }}
          >
            {contact.heading}
          </h2>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 22,
              alignItems: "center",
              marginTop: 6,
            }}
          >
            <a
              href={`mailto:${identity.email}`}
              style={{
                fontSize: "clamp(16px, 3.4vw, 20px)",
                borderBottom: "1px solid oklch(0.5 0.09 240)",
                paddingBottom: 3,
                wordBreak: "break-all",
              }}
            >
              {identity.email}
            </a>
            <span
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 16,
                ...mono,
                fontSize: 12.5,
                letterSpacing: "0.06em",
              }}
            >
              <a href={identity.links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <a
                href={identity.links.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
              <a href={identity.links.resume}>Résumé ↓</a>
            </span>
          </div>
        </section>

        <footer
          style={{
            padding: "20px clamp(20px, 5vw, 44px)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "8px 20px",
            ...mono,
            fontSize: 11,
            letterSpacing: "0.08em",
            color: "oklch(0.55 0.008 250)",
          }}
        >
          <span>© 2026 {identity.name}</span>
        </footer>
      </div>
    </>
  );
}

function renderAccentHeadline(
  headline: string,
  accentWord: string,
  accentColor: string,
) {
  const idx = headline.indexOf(accentWord);
  if (idx === -1) return headline;
  return (
    <>
      {headline.slice(0, idx)}
      <span style={{ color: accentColor }}>{accentWord}</span>
      {headline.slice(idx + accentWord.length)}
    </>
  );
}
