import React from 'react';
import { motion } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

interface AnimatedListItemProps {
  children: React.ReactNode;
  index?: number;
  className?: string;
}

/**
 * Staggered list/card wrapper for mobile transaction cards and activity entries.
 */
export const AnimatedListItem: React.FC<AnimatedListItemProps> = ({
  children,
  index = 0,
  className = '',
}) => {
  const { reducedMotion } = usePointerEffectsEnabled();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.03, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedTableRowProps {
  children: React.ReactNode;
  index?: number;
  className?: string;
}

/**
 * Lightweight staggered table row entrance without blocking table layout.
 */
export const AnimatedTableRow: React.FC<AnimatedTableRowProps> = ({
  children,
  index = 0,
  className = '',
}) => {
  const { reducedMotion } = usePointerEffectsEnabled();

  if (reducedMotion) {
    return <tr className={className}>{children}</tr>;
  }

  return (
    <motion.tr
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: Math.min(index * 0.025, 0.2),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.tr>
  );
};
