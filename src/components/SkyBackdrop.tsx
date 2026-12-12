"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface CloudLayer {
  box: [number, number, number, number];
  depth: number;
  filter: string;
  opacity: number;
  body: (fillId: string, accentWarm: string, accentSoft: string) => ReactNode;
}

const CLOUDS: CloudLayer[] = [
  {
    box: [-80, 90, 680, 200],
    depth: 0.3,
    filter: "paintSoft",
    opacity: 0.58,
    body: (_f, _w, soft) => <ellipse cx="260" cy="190" rx="260" ry="60" fill={soft} />,
  },
  {
    box: [780, 40, 740, 200],
    depth: 0.25,
    filter: "paintSoft",
    opacity: 0.58,
    body: (_f, warm) => <ellipse cx="1150" cy="140" rx="300" ry="50" fill={warm} />,
  },
  {
    box: [520, 190, 380, 200],
    depth: 0.45,
    filter: "paint",
    opacity: 0.74,
    body: (f) => (
      <>
        <ellipse cx="700" cy="300" rx="120" ry="48" fill={f} />
        <ellipse cx="650" cy="275" rx="70" ry="45" fill={f} />
      </>
    ),
  },
  {
    box: [1280, 140, 360, 180],
    depth: 0.4,
    filter: "paint",
    opacity: 0.7,
    body: (f) => (
      <>
        <ellipse cx="1460" cy="230" rx="110" ry="40" fill={f} />
        <ellipse cx="1420" cy="210" rx="60" ry="38" fill={f} />
      </>
    ),
  },
  {
    box: [560, 170, 1200, 640],
    depth: 1,
    filter: "paint",
    opacity: 0.92,
    body: (f, warm) => (
      <>
        <ellipse cx="1180" cy="560" rx="360" ry="170" fill={f} />
        <ellipse cx="1000" cy="470" rx="190" ry="150" fill={f} />
        <ellipse cx="1290" cy="400" rx="210" ry="180" fill={f} />
        <ellipse cx="1470" cy="520" rx="200" ry="140" fill={f} />
        <ellipse cx="1300" cy="330" rx="120" ry="80" fill={warm} opacity=".85" />
      </>
    ),
  },
  {
    box: [-200, 420, 1000, 560],
    depth: 0.85,
    filter: "paint",
    opacity: 0.88,
    body: (f, warm) => (
      <>
        <ellipse cx="300" cy="760" rx="420" ry="150" fill={f} />
        <ellipse cx="140" cy="660" rx="190" ry="130" fill={f} />
        <ellipse cx="420" cy="650" rx="160" ry="120" fill={f} />
        <ellipse cx="400" cy="590" rx="90" ry="50" fill={warm} opacity=".75" />
      </>
    ),
  },
];

// Deterministic rich starfield (90 stars across 3 depth tiers)
const STARS = Array.from({ length: 90 }, (_, i) => {
  const x = ((i * 73 + 19) % 97) + 1.5;
  const y = ((i * 41 + 7) % 94) + 2;
  const tier = i % 5 === 0 ? "bright" : i % 2 === 0 ? "mid" : "dim";
  const r = tier === "bright" ? 2.1 : tier === "mid" ? 1.4 : 0.95;
  const dur = `${(2.4 + ((i * 17) % 32) / 10).toFixed(1)}s`;
  const delay = `${(((i * 13) % 40) / 10).toFixed(1)}s`;
  const gold = i % 4 === 0;
  const sparkle = i % 11 === 0;
  return { x, y, r, dur, delay, gold, sparkle };
});

// Deterministic sunlit motes for Day Sky mode (45 floating particles)
const DAY_MOTES = Array.from({ length: 45 }, (_, i) => ({
  x: ((i * 67 + 13) % 96) + 2,
  y: ((i * 53 + 11) % 92) + 4,
  r: i % 5 === 0 ? 4.2 : i % 2 === 0 ? 2.6 : 1.6,
  speedX: 4 + (i % 7) * 1.4,
  speedY: -(3 + (i % 5) * 1.1),
  gold: i % 3 === 0,
}));

const isReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SkyBackdrop({ isDark = false }: { isDark?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cloudRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glowRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    const host = rootRef.current;
    if (!host || isReducedMotion()) return;

    const r = Math.random;
    const state = CLOUDS.map((c) => ({
      x: 0,
      base: (5 + r() * 8) * (0.4 + c.depth),
      p: [20 + r() * 25, 45 + r() * 40, 9 + r() * 8, 14 + r() * 10].map(
        (s) => (Math.PI * 2) / s
      ),
      ph: [r(), r(), r(), r()].map((v) => v * Math.PI * 2),
    }));

    const finePointer = window.matchMedia("(pointer: fine) and (min-width: 901px)").matches;
    let mx = 0,
      my = 0,
      tx = 0,
      ty = 0,
      raf = 0,
      last = 0,
      t = r() * 1000,
      visible = true;

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      t += dt;
      mx += (tx - mx) * 0.05;
      my += (ty - my) * 0.05;
      const W = host.clientWidth || window.innerWidth;

      CLOUDS.forEach((c, i) => {
        const s = state[i];
        const el = cloudRefs.current[i];
        if (!el) return;
        const v =
          s.base *
          (1 + 0.7 * Math.sin(t * s.p[0] + s.ph[0]) + 0.4 * Math.sin(t * s.p[1] + s.ph[1]));
        s.x += v * dt;
        const left = (c.box[0] / 1600) * W;
        const cw = (c.box[2] / 1600) * W;
        if (left + s.x > W) s.x -= W + cw;
        else if (left + s.x + cw < 0) s.x += W + cw;
        const y = 6 * c.depth * Math.sin(t * s.p[2] + s.ph[2]);
        const sc = 1 + 0.025 * Math.sin(t * s.p[3] + s.ph[3]);
        el.style.transform = `translate3d(${(s.x + mx * 22 * c.depth).toFixed(2)}px,${(
          y +
          my * 12 * c.depth
        ).toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      });
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${(mx * 90).toFixed(1)}px,${(my * 60).toFixed(1)}px,0)`;
      }
      if (fgRef.current) {
        fgRef.current.style.transform = `translate3d(${(mx * -26).toFixed(1)}px,${(my * -16).toFixed(1)}px,0)`;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const cw = (canvas.width = window.innerWidth);
          const ch = (canvas.height = window.innerHeight);
          ctx.clearRect(0, 0, cw, ch);
          if (isDarkRef.current && finePointer) {
            const px = (mx + 0.5) * cw;
            const py = (my + 0.5) * ch;
            const near = STARS.map((s) => ({ x: (s.x / 100) * cw, y: (s.y / 100) * ch }))
              .filter((p) => Math.hypot(p.x - px, p.y - py) < 130);
            ctx.strokeStyle = "rgba(251, 207, 125, 0.22)";
            ctx.lineWidth = 0.85;
            for (let i = 0; i < near.length; i++) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(near[i].x, near[i].y);
              ctx.stroke();
            }
          } else if (!isDarkRef.current) {
            const px = (mx + 0.5) * cw;
            const py = (my + 0.5) * ch;
            // Cursor-following falling sunset rays
            const sunX = cw * 0.84 + mx * 110;
            const sunY = -40 + my * 40;
            const rayOffsets = [-0.48, -0.26, -0.06, 0.16, 0.36];
            for (let i = 0; i < rayOffsets.length; i++) {
              const spread = rayOffsets[i] + mx * 0.22;
              const targetX = sunX + spread * cw * 0.72;
              const width = 90 + (i % 2) * 55;
              const grad = ctx.createLinearGradient(sunX, 0, targetX, ch);
              grad.addColorStop(0, "rgba(254, 240, 138, 0.26)");
              grad.addColorStop(0.5, "rgba(251, 146, 60, 0.11)");
              grad.addColorStop(1, "rgba(251, 146, 60, 0)");
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(sunX - 18, sunY);
              ctx.lineTo(sunX + 18, sunY);
              ctx.lineTo(targetX + width, ch);
              ctx.lineTo(targetX - width, ch);
              ctx.closePath();
              ctx.fill();
            }

            for (const m of DAY_MOTES) {
              const bx = (((m.x / 100) * cw + t * m.speedX) % (cw + 40)) - 20;
              const by = ((((m.y / 100) * ch + t * m.speedY) % (ch + 40)) + ch + 40) % (ch + 40) - 20;
              const dist = finePointer ? Math.hypot(bx - px, by - py) : 999;
              const boost = dist < 140 ? 1 + (140 - dist) / 140 : 1;
              ctx.beginPath();
              ctx.arc(bx, by, m.r * boost, 0, Math.PI * 2);
              ctx.fillStyle = m.gold
                ? `rgba(251, 191, 36, ${dist < 140 ? 0.34 : 0.18})`
                : `rgba(255, 255, 255, ${dist < 140 ? 0.65 : 0.42})`;
              ctx.fill();
            }
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };

    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(host);

    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", run);
    run();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  const cloudFill = isDark ? "url(#nightCloudBody)" : "url(#dayCloudBody)";
  const accentWarm = isDark ? "#35496e" : "#ffe4cc";
  const accentSoft = isDark ? "#253654" : "#f3e8ff";

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="dayCloudBody" cx=".55" cy=".3" r=".75">
            <stop offset="0" stopColor="#fff7e2" />
            <stop offset=".5" stopColor="#e8cda0" />
            <stop offset="1" stopColor="#46696e" />
          </radialGradient>
          <radialGradient id="nightCloudBody" cx=".55" cy=".25" r=".78">
            <stop offset="0" stopColor="#435a85" />
            <stop offset=".5" stopColor="#263654" />
            <stop offset="1" stopColor="#121d33" />
          </radialGradient>
          <filter id="paint" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="70" />
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id="paintSoft" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="45" />
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
      </svg>

      {/* Dreamy Moody Golden-Vortex & Wildflower Meadow (Light Mode) */}
      {!isDark && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <svg
            viewBox="0 0 1600 900"
            className="fixed inset-0 w-screen h-screen"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="vortexGlow" cx="54%" cy="38%" r="44%">
                <stop offset="0%" stopColor="#fffbeb" stopOpacity="0.88" />
                <stop offset="35%" stopColor="#fde68a" stopOpacity="0.48" />
                <stop offset="68%" stopColor="#d99b4e" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#16333c" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="flareGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="28%" stopColor="#fef08a" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="hillGrad" x1="0%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#4c5c39" stopOpacity="0.92" />
                <stop offset="45%" stopColor="#263322" stopOpacity="0.97" />
                <stop offset="100%" stopColor="#111a14" stopOpacity="1" />
              </linearGradient>
              <filter id="softBokeh" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <filter id="vortexBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4.5" />
              </filter>
            </defs>

            {/* Ambient golden vortex aura */}
            <rect width="1600" height="900" fill="url(#vortexGlow)" />

            {/* Concentric rotating golden-light spiral rings */}
            <g className="vortex-breathe" style={{ transformOrigin: "860px 330px" }} filter="url(#vortexBlur)">
              {[
                { rx: 460, ry: 210, rot: -12, op: 0.42, sw: 14 },
                { rx: 380, ry: 170, rot: -10, op: 0.52, sw: 10 },
                { rx: 300, ry: 132, rot: -8, op: 0.62, sw: 7 },
                { rx: 220, ry: 95, rot: -6, op: 0.58, sw: 5 },
                { rx: 145, ry: 62, rot: -4, op: 0.48, sw: 3.5 },
              ].map((ring, idx) => (
                <ellipse
                  key={idx}
                  cx="860"
                  cy="330"
                  rx={ring.rx}
                  ry={ring.ry}
                  transform={`rotate(${ring.rot} 860 330)`}
                  fill="none"
                  stroke="#fef3c7"
                  strokeWidth={ring.sw}
                  strokeDasharray={idx % 2 === 0 ? "520 110 340 90" : "410 85 280 70"}
                  opacity={ring.op}
                />
              ))}
            </g>

            {/* Bright golden star-flare on right vortex rim */}
            <g transform="translate(1225, 385)">
              <circle r="76" fill="url(#flareGlow)" />
              <path
                d="M 0 -34 L 4 -4 L 34 0 L 4 4 L 0 34 L -4 4 L -34 0 L -4 -4 Z"
                fill="#ffffff"
                opacity="0.92"
              />
            </g>

            {/* Editorial geometric framing: interlocking ring chains + orbital arcs + crosshair stars (no text) */}
            <g stroke="#fff8eb" fill="none" opacity="0.34">
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <circle key={`lc-${n}`} cx={240 + n * 16} cy={72} r={18} strokeWidth="0.9" />
              ))}
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <circle key={`rc-${n}`} cx={1255 + n * 16} cy={72} r={18} strokeWidth="0.9" />
              ))}
              <ellipse cx="800" cy="540" rx="880" ry="180" transform="rotate(-6 800 540)" strokeWidth="0.85" />
              <ellipse cx="1440" cy="430" rx="130" ry="42" transform="rotate(14 1440 430)" strokeWidth="0.9" />
              <ellipse cx="320" cy="830" rx="340" ry="95" transform="rotate(16 320 830)" strokeWidth="0.85" />
            </g>

            {/* Crosshair 4-point stars at editorial nodes */}
            {[
              { x: 800, y: 42 },
              { x: 112, y: 545 },
              { x: 1488, y: 545 },
              { x: 640, y: 845 },
            ].map((pt, idx) => (
              <path
                key={`ch-${idx}`}
                d={`M ${pt.x} ${pt.y - 10} L ${pt.x + 2} ${pt.y - 2} L ${pt.x + 10} ${pt.y} L ${pt.x + 2} ${pt.y + 2} L ${pt.x} ${pt.y + 10} L ${pt.x - 2} ${pt.y + 2} L ${pt.x - 10} ${pt.y} L ${pt.x - 2} ${pt.y - 2} Z`}
                fill="#fff8eb"
                opacity="0.65"
              />
            ))}

            {/* Sloping wildflower meadow hill silhouette */}
            <path
              d="M -40 420 Q 420 580 860 660 T 1640 735 L 1640 940 L -40 940 Z"
              fill="url(#hillGrad)"
            />
            <path
              d="M -40 420 Q 420 580 860 660 T 1640 735"
              fill="none"
              stroke="#fde68a"
              strokeWidth="4"
              opacity="0.45"
              filter="url(#vortexBlur)"
            />

            {/* Soft-focus bokeh wildflowers along the meadow */}
            <g filter="url(#softBokeh)">
              {[
                { cx: 180, cy: 640, r: 28, c: "#fff7ed", o: 0.72 },
                { cx: 310, cy: 695, r: 34, c: "#fb923c", o: 0.65 },
                { cx: 455, cy: 655, r: 24, c: "#fef08a", o: 0.62 },
                { cx: 580, cy: 745, r: 30, c: "#f97316", o: 0.58 },
                { cx: 740, cy: 715, r: 22, c: "#fffbeb", o: 0.6 },
                { cx: 960, cy: 770, r: 26, c: "#fb923c", o: 0.55 },
                { cx: 1140, cy: 750, r: 20, c: "#fde047", o: 0.55 },
                { cx: 1320, cy: 810, r: 28, c: "#fff7ed", o: 0.48 },
                { cx: 105, cy: 775, r: 32, c: "#ea580c", o: 0.52 },
              ].map((fl, idx) => (
                <circle key={`fl-${idx}`} cx={fl.cx} cy={fl.cy} r={fl.r} fill={fl.c} opacity={fl.o} />
              ))}
            </g>
          </svg>

          {[
            { top: "14%", dur: "30s", delay: "-6s", scale: 1 },
            { top: "22%", dur: "36s", delay: "-18s", scale: 0.78 },
          ].map((b, idx) => (
            <svg
              key={idx}
              width={26 * b.scale}
              height={12 * b.scale}
              viewBox="0 0 26 12"
              className="absolute left-0 bird-glide"
              style={
                {
                  top: b.top,
                  "--glide-dur": b.dur,
                  "--glide-delay": b.delay,
                } as React.CSSProperties
              }
            >
              <path
                d="M1 9 Q7 1 13 7 Q19 1 25 9"
                fill="none"
                stroke="#fef3c7"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.55"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Living Starry Night Layer */}
      {isDark && (
        <svg
          viewBox="0 0 1600 900"
          className="fixed inset-0 w-screen h-screen"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="nightAurora1" cx="22%" cy="15%" r="55%">
              <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nightAurora2" cx="82%" cy="20%" r="50%">
              <stop offset="0%" stopColor="#fbcf7d" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="aurora-breathe" style={{ transformOrigin: "800px 450px" }}>
            <rect width="1600" height="900" fill="url(#nightAurora1)" />
            <rect width="1600" height="900" fill="url(#nightAurora2)" />
          </g>

          {/* Subtle shooting star */}
          <line
            x1="1380"
            y1="110"
            x2="1470"
            y2="60"
            stroke="#fbcf7d"
            strokeWidth="2"
            strokeLinecap="round"
            className="shooting-star"
          />

          {STARS.map((s, idx) => {
            const cx = s.x * 16;
            const cy = s.y * 9;
            const color = s.gold ? "#fbcf7d" : "#e2e8f0";
            return s.sparkle ? (
              <path
                key={idx}
                d={`M ${cx} ${cy - 6} L ${cx + 1.5} ${cy - 1.5} L ${cx + 6} ${cy} L ${cx + 1.5} ${cy + 1.5} L ${cx} ${cy + 6} L ${cx - 1.5} ${cy + 1.5} L ${cx - 6} ${cy} L ${cx - 1.5} ${cy - 1.5} Z`}
                fill={color}
                className="star-twinkle"
                style={
                  {
                    "--twinkle-dur": s.dur,
                    "--twinkle-delay": s.delay,
                    transformOrigin: `${cx}px ${cy}px`,
                  } as React.CSSProperties
                }
              />
            ) : (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={s.r}
                fill={color}
                className="star-twinkle"
                style={
                  {
                    "--twinkle-dur": s.dur,
                    "--twinkle-delay": s.delay,
                    transformOrigin: `${cx}px ${cy}px`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </svg>
      )}

      {/* Drifting Painterly Clouds */}
      {CLOUDS.map((c, i) => (
        <div
          key={i}
          ref={(el) => {
            cloudRefs.current[i] = el;
          }}
          className="absolute will-change-transform"
          style={{
            left: `${(c.box[0] / 1600) * 100}%`,
            top: `${(c.box[1] / 900) * 100}%`,
            width: `${(c.box[2] / 1600) * 100}%`,
            opacity: isDark ? c.opacity * 0.72 : c.opacity,
          }}
        >
          <svg viewBox={c.box.join(" ")} width="100%" style={{ display: "block", overflow: "visible" }}>
            <g filter={`url(#${c.filter})`}>{c.body(cloudFill, accentWarm, accentSoft)}</g>
          </svg>
        </div>
      ))}

      {/* Interactive Constellation Canvas (Dark Mode) */}
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" />

      {/* Horizon Sun-Ray / Moon-Halo Rim */}
      <div
        className="fixed -top-24 right-[6%] w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-700"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(251, 207, 125, 0.16), rgba(165, 180, 252, 0.08) 55%, transparent 75%)"
            : "radial-gradient(circle, rgba(254, 215, 170, 0.65), rgba(251, 113, 133, 0.22) 55%, transparent 75%)",
        }}
      />

      {/* Interactive Cursor-Parallax Atmospheric Glow */}
      <div
        ref={glowRef}
        className="fixed inset-0 will-change-transform transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(520px 360px at 50% 35%, rgba(165, 180, 252, 0.12), rgba(251, 207, 125, 0.05) 45%, transparent 72%)"
            : "radial-gradient(560px 380px at 50% 30%, rgba(124, 221, 255, 0.24), rgba(255, 244, 223, 0.16) 45%, transparent 72%)",
        }}
      />

      {/* Subtle Foreground-Overlapping Edge Mist & Starlight Motes */}
      <div
        ref={fgRef}
        className="fixed inset-0 z-10 pointer-events-none will-change-transform"
      >
        <div
          className="absolute -bottom-16 -left-20 w-[42vw] h-48 rounded-full blur-3xl transition-colors duration-500"
          style={{
            background: isDark ? "rgba(99, 102, 241, 0.12)" : "rgba(255, 255, 255, 0.45)",
          }}
        />
        <div
          className="absolute -top-12 -right-16 w-[36vw] h-44 rounded-full blur-3xl transition-colors duration-500"
          style={{
            background: isDark ? "rgba(251, 207, 125, 0.09)" : "rgba(200, 241, 255, 0.45)",
          }}
        />
        {!isDark && (
          <div
            className="absolute top-[38%] -right-24 w-[28vw] h-28 rounded-full blur-2xl opacity-35"
            style={{ background: "rgba(255, 255, 255, 0.72)" }}
          />
        )}
      </div>
    </div>
  );
}
