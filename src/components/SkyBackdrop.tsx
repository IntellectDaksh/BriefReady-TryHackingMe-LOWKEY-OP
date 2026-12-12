"use client";

const STARS = [
  { x: 6, y: 12, r: 1.4, dur: "3.4s", delay: "0.2s", gold: false },
  { x: 14, y: 26, r: 1.1, dur: "4.6s", delay: "1.1s", gold: true },
  { x: 22, y: 9, r: 1.6, dur: "3.8s", delay: "0.7s", gold: false },
  { x: 31, y: 34, r: 1.0, dur: "5.2s", delay: "1.8s", gold: false },
  { x: 39, y: 16, r: 1.5, dur: "4.1s", delay: "0.4s", gold: true },
  { x: 48, y: 28, r: 1.2, dur: "3.6s", delay: "2.1s", gold: false },
  { x: 56, y: 8, r: 1.7, dur: "4.9s", delay: "0.9s", gold: false },
  { x: 64, y: 22, r: 1.1, dur: "3.5s", delay: "1.5s", gold: true },
  { x: 72, y: 14, r: 1.5, dur: "4.4s", delay: "0.3s", gold: false },
  { x: 81, y: 31, r: 1.2, dur: "5.0s", delay: "2.4s", gold: false },
  { x: 89, y: 11, r: 1.8, dur: "3.9s", delay: "0.6s", gold: true },
  { x: 94, y: 24, r: 1.1, dur: "4.7s", delay: "1.3s", gold: false },
  { x: 11, y: 58, r: 1.2, dur: "4.3s", delay: "0.8s", gold: false },
  { x: 27, y: 66, r: 1.4, dur: "3.7s", delay: "1.9s", gold: true },
  { x: 44, y: 74, r: 1.0, dur: "5.1s", delay: "0.5s", gold: false },
  { x: 61, y: 62, r: 1.5, dur: "4.0s", delay: "2.2s", gold: false },
  { x: 78, y: 69, r: 1.2, dur: "3.6s", delay: "1.0s", gold: true },
  { x: 91, y: 54, r: 1.5, dur: "4.8s", delay: "0.1s", gold: false },
];

export function SkyBackdrop({ isDark = false }: { isDark?: boolean }) {
  if (isDark) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <svg
          viewBox="0 0 1600 900"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMin slice"
        >
          <defs>
            <radialGradient id="nightAurora1" cx="20%" cy="10%" r="55%">
              <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="nightAurora2" cx="85%" cy="15%" r="50%">
              <stop offset="0%" stopColor="#fbcf7d" stopOpacity="0.11" />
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
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <svg
        viewBox="0 0 1600 720"
        className="w-full h-full object-cover opacity-80"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <filter id="skyBlur" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="28" />
          </filter>
          <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#dff3ff" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <g filter="url(#skyBlur)">
          <ellipse cx="220" cy="140" rx="340" ry="90" fill="#c8f1ff" opacity="0.55" />
          <ellipse cx="1280" cy="110" rx="380" ry="110" fill="#7cddff" opacity="0.32" />
          <ellipse cx="820" cy="240" rx="280" ry="70" fill="url(#cloudGrad)" opacity="0.7" />
          <ellipse cx="1400" cy="480" rx="360" ry="140" fill="url(#cloudGrad)" opacity="0.75" />
          <ellipse cx="180" cy="540" rx="320" ry="120" fill="#e9f6ff" opacity="0.7" />
        </g>
      </svg>
    </div>
  );
}
