import React from 'react';
import { motion } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

export interface BlurTextSegment {
  text: string;
  className?: string;
}

interface BlurTextProps {
  segments: BlurTextSegment[];
  className?: string;
  as?: 'h1' | 'h2' | 'p' | 'div';
  delayStep?: number;
}

/**
 * Word-by-word blur-to-crisp executive reveal built on Framer Motion.
 * Respects prefers-reduced-motion and renders immediately without clipping.
 */
export const BlurText: React.FC<BlurTextProps> = ({
  segments,
  className = '',
  as = 'h1',
  delayStep = 0.045,
}) => {
  const { reducedMotion } = usePointerEffectsEnabled();
  const MotionTag = motion[as];

  let wordIndex = 0;

  return (
    <MotionTag className={className}>
      {segments.map((seg, segIdx) => {
        const words = seg.text.split(' ');
        return (
          <React.Fragment key={`seg-${segIdx}`}>
            {words.map((word, wIdx) => {
              const currentIdx = wordIndex++;
              if (reducedMotion) {
                return (
                  <span key={`w-${segIdx}-${wIdx}`} className={seg.className}>
                    {word}
                    {wIdx < words.length - 1 || segIdx < segments.length - 1 ? ' ' : ''}
                  </span>
                );
              }
              return (
                <React.Fragment key={`w-${segIdx}-${wIdx}`}>
                  <motion.span
                    initial={{ opacity: 0, filter: 'blur(8px)', y: 8 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(currentIdx * delayStep, 0.55),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block will-change-[transform,filter,opacity] ${seg.className || ''}`}
                  >
                    {word}
                  </motion.span>
                  {(wIdx < words.length - 1 || segIdx < segments.length - 1) && ' '}
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </MotionTag>
  );
};
