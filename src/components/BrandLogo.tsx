import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  showHindi?: boolean;
  className?: string;
}

/**
 * Consistent Laal's Kitchen wordmark with a crisp minimalist wok-and-flame emblem.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  showHindi = false,
  className = '',
}) => {
  const textColor = variant === 'light' ? 'text-[#FFF8EF]' : 'text-[#171717]';
  const hindiColor = variant === 'light' ? 'text-[#FFC857]' : 'text-[#B51F24]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="9" fill="#B51F24" />
        {/* Flame rising above wok */}
        <path
          d="M18.2 7.5C19.8 10 21.8 11.4 21.8 14C21.8 16.1 20.1 17.8 18 17.8C15.9 17.8 14.2 16.1 14.2 14C14.2 12.7 14.9 11.6 15.7 10.6C15.8 12.1 16.7 12.6 17.2 12.4C17.1 10.5 17.6 8.8 18.2 7.5Z"
          fill="#FFC857"
        />
        {/* Wok silhouette */}
        <path
          d="M7.5 19.5H28.5C27.6 24.7 23.2 28 18 28C12.8 28 8.4 24.7 7.5 19.5Z"
          fill="#FFF8EF"
        />
        {/* Wok handle */}
        <path d="M27.5 19.5L31.5 16.8" stroke="#F47B20" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M8.5 19.5L4.5 16.8" stroke="#F47B20" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-bold tracking-tight ${textColor}`}>
          Laal&apos;s Kitchen
        </span>
        {showHindi && (
          <span className={`text-[11px] font-medium tracking-normal mt-0.5 ${hindiColor}`}>
            लाल&apos;स किचन
          </span>
        )}
      </span>
    </span>
  );
};
