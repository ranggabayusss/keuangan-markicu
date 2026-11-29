import React from 'react';

interface ShinyTextProps {
  children: React.ReactNode;
  variant?: 'blue' | 'emerald';
  className?: string;
}

/**
 * Subtle metallic gradient sweep on executive badges and eyebrow labels.
 */
export const ShinyText: React.FC<ShinyTextProps> = ({
  children,
  variant = 'blue',
  className = '',
}) => {
  const baseClass = variant === 'emerald' ? 'reactbits-shiny-emerald' : 'reactbits-shiny-light';
  return <span className={`${baseClass} ${className}`}>{children}</span>;
};
