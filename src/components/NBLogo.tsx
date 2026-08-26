import React from 'react';

interface NBLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  className?: string;
  glow?: boolean;
}

export const NBLogo: React.FC<NBLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
  glow = true,
}) => {
  const sizePixels = {
    xs: 18,
    sm: 24,
    md: 32,
    lg: 40,
    xl: 52,
    '2xl': 100,
  }[size];

  const textSizes = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-2xl',
    '2xl': 'text-4xl',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Aesthetic Minimalist NB Vector Icon */}
      <div className="relative flex items-center justify-center shrink-0">
        {glow && (
          <div
            className="absolute inset-0 rounded-xl bg-gradient-to-tr from-[#00e676]/30 via-[#00e5ff]/20 to-blue-500/10 blur-md opacity-70 pointer-events-none"
            style={{ width: sizePixels, height: sizePixels }}
          />
        )}
        <svg
          width={sizePixels}
          height={sizePixels}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 transition-transform duration-300 hover:scale-105"
        >
          <rect width="64" height="64" rx="16" fill="#040a12" />
          <rect
            x="1"
            y="1"
            width="62"
            height="62"
            rx="15"
            fill="none"
            stroke="url(#nb-react-glow)"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />

          <defs>
            <linearGradient id="nb-react-glow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00e676" />
              <stop offset="50%" stopColor="#00e5ff" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>

          {/* Minimalist Aesthetic NB Geometry */}
          <path
            d="M16 46V18L30 46V18"
            stroke="#00e676"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 18H42C46.2 18 49 20.8 49 24.5C49 28.2 46.2 31 42 31H33"
            stroke="#00e5ff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 31H43.5C48 31 51 33.8 51 38.5C51 43.2 48 46 43.5 46H33"
            stroke="#00e5ff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="18" r="2" fill="#00e676" />
        </svg>
      </div>

      {/* Brand Text */}
      {showText && (
        <div className="flex items-center gap-1 font-mono tracking-tight leading-none">
          <span className={`font-bold text-white ${textSizes}`}>
            NB<span className="text-[#00e676]">online</span>
          </span>
          <span className="text-[10px] font-semibold text-emerald-400/90 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/30 font-sans ml-0.5">
            5.0
          </span>
        </div>
      )}
    </div>
  );
};
