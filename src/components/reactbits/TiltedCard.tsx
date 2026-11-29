import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Restrained 3D perspective tilt + soft specular glare hover inspired by React Bits TiltedCard & GlareHover.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  className = '',
  maxTilt = 6,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { canAnimatePointer } = usePointerEffectsEnabled();
  const [tilt, setTilt] = useState<{
    rotateX: number;
    rotateY: number;
    glareX: number;
    glareY: number;
    hovered: boolean;
  }>({
    rotateX: 0,
    rotateY: 0,
    glareX: 50,
    glareY: 50,
    hovered: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canAnimatePointer || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * maxTilt * 2,
      rotateY: (px - 0.5) * maxTilt * 2,
      glareX: px * 100,
      glareY: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    if (!tilt.hovered) return;
    setTilt({
      rotateX: 0,
      rotateY: 0,
      glareX: 50,
      glareY: 50,
      hovered: false,
    });
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          canAnimatePointer
            ? {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                scale: tilt.hovered ? 1.01 : 1,
              }
            : { rotateX: 0, rotateY: 0, scale: 1 }
        }
        transition={{ type: 'spring', stiffness: 320, damping: 26, mass: 0.8 }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative rounded-3xl ${className}`}
      >
        {children}
        {canAnimatePointer && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300"
            style={{
              opacity: tilt.hovered ? 0.55 : 0,
              background: `radial-gradient(280px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.28), transparent 70%)`,
            }}
          />
        )}
      </motion.div>
    </div>
  );
};
