import { useCallback, useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/effects';
import { holdEntrancesUntil } from '../lib/entrance';

export interface CurtainHandle {
  /** Slides the three panels over the page. Resolves once it is fully covered. */
  cover(label: string): Promise<void>;
  /** Lifts the panels off the page. */
  reveal(): void;
}

type Phase = 'idle' | 'cover' | 'reveal';

const COVER = { duration: 0.46, stagger: 0.06 };
const REVEAL = { duration: 0.62, stagger: 0.07 };
// Entrances start a little after the first panel begins to lift.
const ENTRANCE_LEAD_MS = 160;

/**
 * Three dark panels that slide across the screen between pages. The first page
 * of the visit never sees them: the site opens straight on its content.
 */
export default function LayerCurtain({ ref }: { ref: Ref<CurtainHandle> }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [label, setLabel] = useState('');
  const phaseRef = useRef<Phase>('idle');
  const covering = useRef<Promise<void> | null>(null);
  const finishCover = useRef<(() => void) | null>(null);

  const panels = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('.curtain-panel') ?? []);

  const enter = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const reveal = useCallback(() => {
    const items = panels();
    if (phaseRef.current !== 'cover' || items.length === 0) return;
    // Asked to lift before the panels finished arriving: whoever waited for
    // them is released, and they go back up from where they are.
    covering.current = null;
    finishCover.current?.();
    finishCover.current = null;
    enter('reveal');
    holdEntrancesUntil(performance.now() + ENTRANCE_LEAD_MS);
    // The front panel leaves first, then the ones behind it.
    gsap.to([...items].reverse(), {
      yPercent: -101,
      duration: REVEAL.duration,
      ease: 'power3.inOut',
      stagger: REVEAL.stagger,
      overwrite: true,
      // The panels stay parked above the screen: the stylesheet hides them
      // while idle, and the next cover brings them back from below.
      onComplete: () => enter('idle'),
    });
  }, [enter]);

  const cover = useCallback((nextLabel: string) => {
    setLabel(nextLabel);
    if (covering.current) return covering.current;
    const items = panels();
    // Reduced motion swaps the page at once.
    if (items.length === 0 || prefersReducedMotion()) return Promise.resolve();
    // Caught mid-lift, the panels come back from where they are.
    const midLift = phaseRef.current === 'reveal';
    enter('cover');
    covering.current = new Promise<void>(resolve => {
      finishCover.current = resolve;
      const arrive: gsap.TweenVars = {
        yPercent: 0,
        duration: COVER.duration,
        ease: 'power3.inOut',
        stagger: COVER.stagger,
        overwrite: true,
        onComplete: () => {
          covering.current = null;
          finishCover.current = null;
          resolve();
        },
      };
      if (midLift) gsap.to(items, arrive);
      else gsap.fromTo(items, { yPercent: 101 }, arrive);
    });
    return covering.current;
  }, [enter]);

  useImperativeHandle(ref, () => ({ cover, reveal }), [cover, reveal]);

  return (
    <div ref={rootRef} className="curtain" data-phase={phase} aria-hidden="true">
      <div className="curtain-panel" />
      <div className="curtain-panel" />
      <div className="curtain-panel"><p className="curtain-label">{label}</p></div>
    </div>
  );
}
