import React from 'react';

interface StarBorderProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Refined slow-gliding luminous pill border accent tailored for primary CTAs.
 */
export const StarBorder: React.FC<StarBorderProps> = ({ children, className = '' }) => {
  return (
    <div className={`relative inline-flex rounded-full p-[1.5px] overflow-hidden ${className}`}>
      <span
        aria-hidden="true"
        className="reactbits-star-glow pointer-events-none absolute left-1/2 top-1/2 w-[220%] aspect-square -z-0 opacity-85"
      />
      <div className="relative z-10 inline-flex rounded-full">{children}</div>
    </div>
  );
};
