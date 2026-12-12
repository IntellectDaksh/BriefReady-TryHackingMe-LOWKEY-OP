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
    opacity: 0.55,
    body: (_f, _w, soft) => <ellipse cx="260" cy="190" rx="260" ry="60" fill={soft} />,
  },
  {
    box: [780, 40, 740, 200],
    depth: 0.25,
    filter: "paintSoft",
    opacity: 0.55,
    body: (_f, warm) => <ellipse cx="1150" cy="140" rx="300" ry="50" fill={warm} />,
  },
  {
    box: [520, 190, 380, 200],
    depth: 0.45,
    filter: "paint",
    opacity: 0.72,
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
    opacity: 0.68,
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

const STARS = [
  { x: 5, y: 11, r: 1.5, dur: "3.2s", delay: "0.1s", gold: false },
  { x: 11, y: 24, r: 1.1, dur: "4.6s", delay: "1.1s", gold: true },
  { x: 17, y: 8, r: 1.7, dur: "3.7s", delay: "0.6s", gold: false },
  { x: 23, y: 31, r: 1.0, dur: "5.2s", delay: "1.8s", gold: false },
  { x: 29, y: 15, r: 1.5, dur: "4.0s", delay: "0.4s", gold: true },
  { x: 35, y: 27, r: 1.2, dur: "3.5s", delay: "2.1s", gold: false },
  { x: 42, y: 7, r: 1.8, dur: "4.8s", delay: "0.9s", gold: false },
  { x: 49, y: 20, r: 1.1, dur: "3.4s", delay: "1.5s", gold: true },
  { x: 55, y: 12, r: 1.5, dur: "4.3s", delay: "0.3s", gold: false },
  { x: 61, y: 30, r: 1.2, dur: "5.0s", delay: "2.4s", gold: false },
  { x: 68, y: 9, r: 1.9, dur: "3.8s", delay: "0.6s", gold: true },
  { x: 74, y: 23, r: 1.1, dur: "4.7s", delay: "1.3s", gold: false },
  { x: 80, y: 14, r: 1.6, dur: "3.9s", delay: "0.2s", gold: false },
  { x: 87, y: 28, r: 1.3, dur: "4.5s", delay: "1.7s", gold: true },
  { x: 93, y: 10, r: 1.6, dur: "3.6s", delay: "0.7s", gold: false },
  { x: 8, y: 48, r: 1.2, dur: "4.3s", delay: "0.8s", gold: false },
  { x: 19, y: 63, r: 1.5, dur: "3.7s", delay: "1.9s", gold: true },
  { x: 33, y: 55, r: 1.1, dur: "5.1s", delay: "0.5s", gold: false },
  { x: 46, y: 72, r: 1.4, dur: "4.0s", delay: "2.2s", gold: false },
  { x: 59, y: 58, r: 1.3, dur: "3.6s", delay: "1.0s", gold: true },
  { x: 71, y: 69, r: 1.6, dur: "4.8s", delay: "0.1s", gold: false },
  { x: 84, y: 52, r: 1.2, dur: "4.2s", delay: "1.4s", gold: true },
  { x: 92, y: 76, r: 1.5, dur: "3.5s", delay: "2.0s", gold: false },
  { x: 14, y: 83, r: 1.3, dur: "4.9s", delay: "0.4s", gold: false },
  { x: 52, y: 86, r: 1.4, dur: "3.8s", delay: "1.6s", gold: true },
  { x: 77, y: 84, r: 1.1, dur: "4.4s", delay: "0.9s", gold: false },
];

const isReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SkyBackdrop({ isDark = false }: { isDark?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cloudRefs = useRef<(HTMLDivElement | null)[]>([]);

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
  const accentWarm = isDark ? "#2a3b59" : "#fff4df";
  const accentSoft = isDark ? "#1e2d47" : "#e9f2f8";

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Shared painterly SVG filter definitions (AdSnitch-inspired) */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="dayCloudBody" cx=".55" cy=".3" r=".75">
            <stop offset="0" stopColor="#fff8ec" />
            <stop offset=".45" stopColor="#f3f1ee" />
            <stop offset="1" stopColor="#9fb7cc" />
          </radialGradient>
          <radialGradient id="nightCloudBody" cx=".55" cy=".3" r=".75">
            <stop offset="0" stopColor="#324668" />
            <stop offset=".5" stopColor="#1e2b45" />
            <stop offset="1" stopColor="#0f172a" />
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

      {/* Starry Night Layer (only in Dark Mode) */}
      {isDark && (
        <svg
          viewBox="0 0 1600 900"
          className="absolute inset-0 w-full h-full object-cover"
          preserveAspectRatio="xMidYMin slice"
        >
          <defs>
            <radialGradient id="nightAurora1" cx="20%" cy="10%" r="55%">
              <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nightAurora2" cx="85%" cy="15%" r="50%">
              <stop offset="0%" stopColor="#fbcf7d" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#nightAurora1)" />
          <rect width="1600" height="900" fill="url(#nightAurora2)" />
          {STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x * 16}
              cy={s.y * 9}
              r={s.r * 1.4}
              fill={s.gold ? "#fbcf7d" : "#f1f5f9"}
              className="star-twinkle"
              style={
                {
                  "--twinkle-dur": s.dur,
                  "--twinkle-delay": s.delay,
                  transformOrigin: `${s.x * 16}px ${s.y * 9}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </svg>
      )}

      {/* Drifting Painterly Clouds (both Day Sky & Moonlit Starry Night) */}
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
            opacity: isDark ? c.opacity * 0.42 : c.opacity,
          }}
        >
          <svg viewBox={c.box.join(" ")} width="100%" style={{ display: "block", overflow: "visible" }}>
            <g filter={`url(#${c.filter})`}>{c.body(cloudFill, accentWarm, accentSoft)}</g>
          </svg>
        </div>
      ))}
    </div>
  );
}
