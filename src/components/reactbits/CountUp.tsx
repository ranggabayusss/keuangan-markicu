import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'framer-motion';
import { usePointerEffectsEnabled } from './pointerUtils';

interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  formatter?: (value: number) => string;
  className?: string;
}

/**
 * Financial CountUp component preserving tabular-nums alignment and smooth ease transitions.
 * Starts from `from` (default 0) on initial mount for clear visual count-up, then interpolates smoothly on subsequent updates.
 */
export const CountUp: React.FC<CountUpProps> = ({
  to,
  from = 0,
  duration = 0.85,
  formatter,
  className = '',
}) => {
  const { reducedMotion } = usePointerEffectsEnabled();
  const hasMountedRef = useRef(false);
  const prevValueRef = useRef<number>(from);
  const [displayValue, setDisplayValue] = useState<number>(reducedMotion ? to : from);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(to);
      prevValueRef.current = to;
      hasMountedRef.current = true;
      return;
    }

    const startVal = hasMountedRef.current ? prevValueRef.current : from;
    hasMountedRef.current = true;

    if (startVal === to) {
      setDisplayValue(to);
      return;
    }

    const controls = animate(startVal, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(to);
        prevValueRef.current = to;
      },
    });

    prevValueRef.current = to;
    return () => controls.stop();
  }, [to, from, duration, reducedMotion]);

  return (
    <span className={`tabular-nums-pro ${className}`}>
      {formatter ? formatter(displayValue) : displayValue.toLocaleString('id-ID')}
    </span>
  );
};
