"use client";

export function SkyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Painterly sky clouds inspired by AdSnitch ghost/ice system */}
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
