export function BrandMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#dm_bg)" stroke="rgba(148,163,184,0.32)" strokeWidth="1" />
      <path d="M16 7V25" stroke="rgba(248,250,252,0.45)" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M9 21C9 15.5 12.5 13 16 10" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M23 21C23 15.5 19.5 13 16 10" stroke="#A78BFA" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="10" r="2.2" fill="#F8FAFC" />
      <defs>
        <linearGradient id="dm_bg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#162242" />
          <stop offset="1" stopColor="#0B1224" />
        </linearGradient>
      </defs>
    </svg>
  );
}
