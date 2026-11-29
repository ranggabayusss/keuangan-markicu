import React from 'react';
import { motion } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

interface AnimatedContentProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
}

/**
 * Scroll-triggered entrance wrapper respecting prefers-reduced-motion.
 */
export const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  delay = 0,
  distance = 18,
  className = '',
}) => {
  const { reducedMotion } = usePointerEffectsEnabled();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
