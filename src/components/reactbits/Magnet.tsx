import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

interface MagnetProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Restrained magnetic button pull strictly active on desktop fine-pointer devices.
 */
export const Magnet: React.FC<MagnetProps> = ({
  children,
  strength = 0.18,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { canAnimatePointer } = usePointerEffectsEnabled();
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canAnimatePointer || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setOffset({
      x: (e.clientX - cx) * strength,
      y: (e.clientY - cy) * strength,
    });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={canAnimatePointer ? { x: offset.x, y: offset.y } : { x: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24, mass: 0.6 }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
};
