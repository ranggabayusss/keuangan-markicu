import { useEffect, useState } from 'react';

/**
 * Tracks whether fine pointer hover interactions and motion animations are allowed.
 * Automatically disables pointer-tracking animations on touch devices or reduced-motion settings.
 */
export function usePointerEffectsEnabled(): {
  finePointer: boolean;
  reducedMotion: boolean;
  canAnimatePointer: boolean;
} {
  const [state, setState] = useState<{ finePointer: boolean; reducedMotion: boolean }>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return { finePointer: false, reducedMotion: false };
    }
    return {
      finePointer: window.matchMedia('(pointer: fine)').matches,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const fineMq = window.matchMedia('(pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setState({
        finePointer: fineMq.matches,
        reducedMotion: motionMq.matches,
      });
    };

    update();
    fineMq.addEventListener('change', update);
    motionMq.addEventListener('change', update);
    return () => {
      fineMq.removeEventListener('change', update);
      motionMq.removeEventListener('change', update);
    };
  }, []);

  return {
    finePointer: state.finePointer,
    reducedMotion: state.reducedMotion,
    canAnimatePointer: state.finePointer && !state.reducedMotion,
  };
}
