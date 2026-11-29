import React, { useRef, useState } from 'react';
import { usePointerEffectsEnabled } from './pointerUtils';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  radius?: number;
}

/**
 * Interactive glass card with restrained cursor-tracking radial spotlight glow.
 * Light mode uses translucent blue frost; Dark mode uses refined glass edge illumination.
 * Pointer tracking is disabled automatically on touch devices and reduced-motion preferences.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  radius = 340,
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { canAnimatePointer } = usePointerEffectsEnabled();
  const [spot, setSpot] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (canAnimatePointer && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setSpot({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      });
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (spot.visible) {
      setSpot((prev) => ({ ...prev, visible: false }));
    }
    onMouseLeave?.(e);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      {...rest}
    >
      {canAnimatePointer && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300 dark:hidden"
            style={{
              opacity: spot.visible ? 1 : 0,
              background: `radial-gradient(${radius}px circle at ${spot.x}px ${spot.y}px, rgba(37, 99, 235, 0.085), transparent 75%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300 hidden dark:block"
            style={{
              opacity: spot.visible ? 1 : 0,
              background: `radial-gradient(${radius}px circle at ${spot.x}px ${spot.y}px, rgba(96, 165, 250, 0.145), transparent 75%)`,
            }}
          />
        </>
      )}
      {children}
    </div>
  );
};
