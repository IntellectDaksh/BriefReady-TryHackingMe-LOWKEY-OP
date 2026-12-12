export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0 text-[#091520]"
    >
      <rect
        x="3"
        y="4"
        width="20"
        height="24"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <line x1="7.5" y1="10.5" x2="18.5" y2="10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="7.5" y1="15.5" x2="14.5" y2="15.5" stroke="#b7741a" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="23" cy="22" r="6.5" fill="#4bc7f4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M20.2 22.1l1.9 1.9 3.7-3.8"
        fill="none"
        stroke="#091520"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
