interface GuardianLogoProps {
  className?: string;
}

export function GuardianLogo({ className = "w-10 h-10" }: GuardianLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shieldBg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#123828" />
          <stop offset="100%" stopColor="#07160F" />
        </linearGradient>
        <linearGradient id="goldTrim" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5D061" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A7B1E" />
        </linearGradient>
        <linearGradient id="rupeeGold" x1="22" y1="18" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FCE38A" />
          <stop offset="100%" stopColor="#D4AF37" />
        </linearGradient>
      </defs>

      <path
        d="M32 4L10 13V29.5C10 43.8 19.4 55.9 32 60C44.6 55.9 54 43.8 54 29.5V13L32 4Z"
        fill="url(#shieldBg)"
        stroke="url(#goldTrim)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 9.5L15 16.5V29.5C15 41 22.3 50.8 32 54.4C41.7 50.8 49 41 49 29.5V16.5L32 9.5Z"
        stroke="#215B42"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M23 21H41M23 28H41M34 21C36.8 21 38.5 22.7 38.5 25.2C38.5 27.9 36.4 30 33.2 30H24.5L37.5 44"
        stroke="url(#rupeeGold)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
