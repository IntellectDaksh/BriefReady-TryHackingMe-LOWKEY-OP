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

// Deterministic sunlit pollen motes for Light Mode (55 floating particles)
const DAY_MOTES = Array.from({ length: 55 }, (_, i) => ({
  x: ((i * 67 + 13) % 96) + 2,
  y: ((i * 53 + 11) % 92) + 4,
  r: i % 5 === 0 ? 3.8 : i % 2 === 0 ? 2.2 : 1.4,
  speedX: 3.5 + (i % 7) * 1.2,
  speedY: -(2.5 + (i % 5) * 1.0),
  gold: i % 3 !== 0,
}));

// Deterministic procedural grass blades along sloping hill
const MEADOW_GRASS = Array.from({ length: 140 }, (_, i) => ({
  nx: (i / 139) * 1.06 - 0.03,
  h: 42 + ((i * 37) % 68),
  phase: (i * 0.73) % (Math.PI * 2),
  width: 1.4 + (i % 3) * 0.7,
  hue: 72 + (i % 24),
  light: 18 + (i % 16),
}));

// Deterministic multi-petal wildflowers along sloping hill
const MEADOW_FLOWERS = Array.from({ length: 28 }, (_, i) => ({
  nx: 0.04 + ((i * 0.034 + (i % 3) * 0.011) % 0.92),
  stemH: 55 + ((i * 29) % 85),
  petals: 5 + (i % 2),
  size: 5.5 + (i % 4) * 2.2,
  phase: (i * 1.1) % (Math.PI * 2),
  palette: i % 3 === 0 ? "rgba(255, 248, 232, 0.88)" : i % 3 === 1 ? "rgba(251, 146, 60, 0.85)" : "rgba(253, 224, 71, 0.82)",
  bokeh: i % 4 === 0,
}));

const hillYAt = (nx: number, ch: number) => ch * (0.56 + 0.22 * nx + 0.03 * Math.sin(nx * 4.2));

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

            // 1. Moody slate-teal -> golden-hour horizon sky
            const skyGrad = ctx.createLinearGradient(0, 0, 0, ch);
            skyGrad.addColorStop(0, "#15323b");
            skyGrad.addColorStop(0.32, "#29535c");
            skyGrad.addColorStop(0.62, "#6a877d");
            skyGrad.addColorStop(1, "#e2c493");
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, cw, ch);

            // 2. Additive golden vortex bloom + rotating spiral arcs + star-flare
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const vx = cw * 0.54 + mx * 28;
            const vy = ch * 0.36 + my * 18;
            const vortexCore = ctx.createRadialGradient(vx, vy, 12, vx, vy, cw * 0.45);
            vortexCore.addColorStop(0, "rgba(255, 250, 230, 0.85)");
            vortexCore.addColorStop(0.28, "rgba(253, 224, 138, 0.45)");
            vortexCore.addColorStop(0.62, "rgba(217, 155, 78, 0.16)");
            vortexCore.addColorStop(1, "rgba(22, 51, 60, 0)");
            ctx.fillStyle = vortexCore;
            ctx.fillRect(0, 0, cw, ch);

            // Rotating concentric golden spiral rings
            const ringCount = 5;
            for (let rIdx = 0; rIdx < ringCount; rIdx++) {
              const rx = cw * (0.12 + rIdx * 0.068);
              const ry = ch * (0.07 + rIdx * 0.042);
              const rot = -0.18 + Math.sin(t * 0.35 + rIdx * 0.6) * 0.05;
              ctx.save();
              ctx.translate(vx, vy);
              ctx.rotate(rot);
              ctx.beginPath();
              ctx.ellipse(0, 0, rx, ry, 0, t * (0.18 + rIdx * 0.03), t * (0.18 + rIdx * 0.03) + Math.PI * 1.55);
              ctx.strokeStyle = `rgba(254, 240, 185, ${0.34 - rIdx * 0.045})`;
              ctx.lineWidth = 10 - rIdx * 1.4;
              ctx.lineCap = "round";
              ctx.stroke();
              ctx.restore();
            }

            // Bright star-flare on right vortex rim
            const fx = cw * 0.76 + mx * 42;
            const fy = ch * 0.41 + my * 22;
            const flare = ctx.createRadialGradient(fx, fy, 2, fx, fy, 95);
            flare.addColorStop(0, "rgba(255, 255, 255, 0.95)");
            flare.addColorStop(0.25, "rgba(254, 240, 138, 0.65)");
            flare.addColorStop(1, "rgba(245, 158, 11, 0)");
            ctx.fillStyle = flare;
            ctx.beginPath();
            ctx.arc(fx, fy, 95, 0, Math.PI * 2);
            ctx.fill();

            // Cursor-following falling volumetric sunset rays
            const rayOffsets = [-0.45, -0.24, -0.05, 0.16, 0.35];
            for (let i = 0; i < rayOffsets.length; i++) {
              const spread = rayOffsets[i] + mx * 0.24;
              const targetX = fx + spread * cw * 0.68;
              const w = 85 + (i % 2) * 50;
              const rGrad = ctx.createLinearGradient(fx, fy - 40, targetX, ch);
              rGrad.addColorStop(0, "rgba(254, 243, 199, 0.24)");
              rGrad.addColorStop(0.55, "rgba(251, 191, 120, 0.09)");
              rGrad.addColorStop(1, "rgba(251, 191, 120, 0)");
              ctx.fillStyle = rGrad;
              ctx.beginPath();
              ctx.moveTo(fx - 14, fy - 40);
              ctx.lineTo(fx + 14, fy - 40);
              ctx.lineTo(targetX + w, ch);
              ctx.lineTo(targetX - w, ch);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();

            // 3. Sloping dark-olive wildflower hill
            const hillGrad = ctx.createLinearGradient(0, ch * 0.5, 0, ch);
            hillGrad.addColorStop(0, "#3b4b2f");
            hillGrad.addColorStop(0.45, "#1f2b1c");
            hillGrad.addColorStop(1, "#0e150e");
            ctx.fillStyle = hillGrad;
            ctx.beginPath();
            ctx.moveTo(0, ch);
            for (let s = 0; s <= 24; s++) {
              const nx = s / 24;
              ctx.lineTo(nx * cw, hillYAt(nx, ch));
            }
            ctx.lineTo(cw, ch);
            ctx.closePath();
            ctx.fill();

            // 4. Swaying backlit grass blades
            for (const g of MEADOW_GRASS) {
              const gx = g.nx * cw;
              const baseY = hillYAt(g.nx, ch) + 26;
              const sway = Math.sin(t * 1.45 + g.nx * 9 + g.phase) * 12 + mx * 10;
              ctx.beginPath();
              ctx.moveTo(gx - g.width, ch);
              ctx.quadraticCurveTo(gx, baseY + (ch - baseY) * 0.35, gx + sway, baseY - g.h * 0.55);
              ctx.quadraticCurveTo(gx + g.width, baseY + (ch - baseY) * 0.35, gx + g.width, ch);
              ctx.fillStyle = `hsla(${g.hue}, 38%, ${g.light}%, 0.85)`;
              ctx.fill();
            }

            // 5. Swaying multi-petal wildflowers + soft foreground bokeh
            for (const f of MEADOW_FLOWERS) {
              const fxPos = f.nx * cw;
              const baseY = hillYAt(f.nx, ch) + 18;
              const sway = Math.sin(t * 1.2 + f.nx * 7 + f.phase) * 14 + mx * 14;
              const headX = fxPos + sway;
              const headY = baseY - f.stemH * 0.55;

              ctx.beginPath();
              ctx.moveTo(fxPos, ch);
              ctx.quadraticCurveTo(fxPos - 4, baseY + 25, headX, headY);
              ctx.strokeStyle = "rgba(62, 79, 44, 0.85)";
              ctx.lineWidth = 1.6;
              ctx.stroke();

              if (f.bokeh) {
                ctx.save();
                ctx.globalCompositeOperation = "screen";
                const bGrad = ctx.createRadialGradient(headX, headY, 1, headX, headY, f.size * 3.1);
                bGrad.addColorStop(0, f.palette);
                bGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
                ctx.fillStyle = bGrad;
                ctx.beginPath();
                ctx.arc(headX, headY, f.size * 3.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              } else {
                ctx.save();
                ctx.translate(headX, headY);
                ctx.rotate(sway * 0.015);
                ctx.fillStyle = f.palette;
                for (let p = 0; p < f.petals; p++) {
                  const a = (p * Math.PI * 2) / f.petals;
                  ctx.beginPath();
                  ctx.ellipse(
                    Math.cos(a) * f.size * 0.62,
                    Math.sin(a) * f.size * 0.62,
                    f.size * 0.45,
                    f.size * 0.25,
                    a,
                    0,
                    Math.PI * 2
                  );
                  ctx.fill();
                }
                ctx.beginPath();
                ctx.arc(0, 0, f.size * 0.26, 0, Math.PI * 2);
                ctx.fillStyle = "#fef08a";
                ctx.fill();
                ctx.restore();
              }
            }

            // 6. Floating sunlit pollen motes
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            for (const m of DAY_MOTES) {
              const bx = (((m.x / 100) * cw + t * m.speedX) % (cw + 40)) - 20;
              const by = ((((m.y / 100) * ch + t * m.speedY) % (ch + 40)) + ch + 40) % (ch + 40) - 20;
              const dist = finePointer ? Math.hypot(bx - px, by - py) : 999;
              const boost = dist < 140 ? 1 + (140 - dist) / 140 : 1;
              ctx.beginPath();
              ctx.arc(bx, by, m.r * boost, 0, Math.PI * 2);
              ctx.fillStyle = m.gold
                ? `rgba(254, 240, 138, ${dist < 140 ? 0.62 : 0.35})`
                : `rgba(255, 255, 255, ${dist < 140 ? 0.72 : 0.45})`;
              ctx.fill();
            }
            ctx.restore();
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

      {/* Editorial Orbital Framing & Crosshair Stars (Light Mode, no static image, no text) */}
      {!isDark && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <svg
            viewBox="0 0 1600 900"
            className="fixed inset-0 w-screen h-screen"
            preserveAspectRatio="xMidYMid slice"
          >
            <g stroke="#fff8eb" fill="none" opacity="0.32">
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
                opacity="0.68"
              />
            ))}
          </svg>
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
