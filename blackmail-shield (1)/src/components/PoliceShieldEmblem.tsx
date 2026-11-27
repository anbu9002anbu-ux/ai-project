import React from 'react';

interface PoliceShieldEmblemProps {
  variant?: 'standby' | 'danger' | 'safe';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const PoliceShieldEmblem: React.FC<PoliceShieldEmblemProps> = ({
  variant = 'standby',
  size = 'lg',
  className = '',
}) => {
  const dimensions =
    size === 'sm' ? 'w-8 h-9' : size === 'md' ? 'w-14 h-16' : 'w-24 h-28';

  const palette = {
    standby: {
      outerStroke: '#94a3b8',
      outerFill: '#0b1830',
      innerFill: '#12264a',
      bannerFill: '#dc2626',
      centerAccent: '#3b82f6',
      starFill: '#e2e8f0',
      glow: 'drop-shadow(0 8px 20px rgba(37, 99, 235, 0.28))',
    },
    danger: {
      outerStroke: '#fca5a5',
      outerFill: '#450a0a',
      innerFill: '#7f1d1d',
      bannerFill: '#dc2626',
      centerAccent: '#ef4444',
      starFill: '#fef2f2',
      glow: 'drop-shadow(0 8px 24px rgba(220, 38, 38, 0.45))',
    },
    safe: {
      outerStroke: '#86efac',
      outerFill: '#052e16',
      innerFill: '#064e3b',
      bannerFill: '#16a34a',
      centerAccent: '#22c55e',
      starFill: '#f0fdf4',
      glow: 'drop-shadow(0 8px 24px rgba(22, 163, 74, 0.38))',
    },
  }[variant];

  return (
    <svg
      viewBox="0 0 100 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 ${className}`}
      style={{filter: palette.glow}}
      aria-hidden="true"
    >
      {/* Classic Police Shield Outer Crest */}
      <path
        d="M50 4L14 14C14 14 8 24 10 34C11 40 12 46 12 54C12 80 30 101 50 112C70 101 88 80 88 54C88 46 89 40 90 34C92 24 86 14 86 14L50 4Z"
        fill={palette.outerFill}
        stroke={palette.outerStroke}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Inner Bevel Shield Body */}
      <path
        d="M50 11L20 19.5C19 23.5 17.5 29 17.5 34.5C17.5 41 18.5 47 18.5 54C18.5 76.5 34 94.5 50 104C66 94.5 81.5 76.5 81.5 54C81.5 47 82.5 41 82.5 34.5C82.5 29 81 23.5 80 19.5L50 11Z"
        fill={palette.innerFill}
        stroke={palette.outerStroke}
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />

      {/* Top Police Crest Band */}
      <path
        d="M19 28H81L79.5 38H20.5L19 28Z"
        fill={palette.bannerFill}
      />

      {/* Three Police Crest Stars */}
      <polygon
        points="35,21 36.2,23.6 39,24 37,26 37.5,28.8 35,27.4 32.5,28.8 33,26 31,24 33.8,23.6"
        fill={palette.starFill}
      />
      <polygon
        points="50,18 51.6,21.2 55,21.7 52.5,24.1 53.1,27.5 50,25.8 46.9,27.5 47.5,24.1 45,21.7 48.4,21.2"
        fill={palette.starFill}
      />
      <polygon
        points="65,21 66.2,23.6 69,24 67,26 67.5,28.8 65,27.4 62.5,28.8 63,26 61,24 63.8,23.6"
        fill={palette.starFill}
      />

      {/* Vertical Police Stripe Accent */}
      <path
        d="M50 43V96"
        stroke={palette.outerStroke}
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />

      {/* Central State Symbol */}
      {variant === 'danger' ? (
        <g>
          <circle
            cx="50"
            cy="67"
            r="17"
            fill="#991b1b"
            stroke="#fca5a5"
            strokeWidth="2"
          />
          <rect x="48" y="56" width="4" height="14" rx="2" fill="#ffffff" />
          <circle cx="50" cy="75" r="2.3" fill="#ffffff" />
        </g>
      ) : variant === 'safe' ? (
        <g>
          <circle
            cx="50"
            cy="67"
            r="17"
            fill="#14532d"
            stroke="#86efac"
            strokeWidth="2"
          />
          <path
            d="M42.5 67.5L47.5 72.5L58 61.5"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g>
          <circle
            cx="50"
            cy="67"
            r="17"
            fill="#0b1830"
            stroke={palette.centerAccent}
            strokeWidth="2"
          />
          <path
            d="M50 56L59 60.5V67C59 72.5 55.2 77.2 50 79C44.8 77.2 41 72.5 41 67V60.5L50 56Z"
            fill={palette.centerAccent}
            fillOpacity="0.35"
            stroke="#e2e8f0"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};
