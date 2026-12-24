import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { Ref } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../lib/effects';
import { holdEntrancesUntil } from '../lib/entrance';
import LayerStack from './LayerStack';

export interface CurtainHandle {
  /** Slides the three plates over the page. Resolves once it is fully covered. */
  cover(label: string): Promise<void>;
  /** Lifts the plates off the page. */
  reveal(): void;
}

type Phase = 'opening' | 'idle' | 'cover' | 'reveal';

type Props = {
  ref: Ref<CurtainHandle>;
  /** One word per plate, shown under the mark in the opening. */
  names: readonly string[];
};

// The opening stays at least this long after the page starts loading, so the
// plates have time to stack. A page reopened in the same tab skips the wait.
const OPENING_MIN_MS = 1250;
// Without a script the stylesheet lifts the opening by itself at this point.
// Keep in sync with the "curtain-failsafe" animation in src/index.css.
const OPENING_FAILSAFE_MS = 4000;
const OPENING_SEEN_KEY = 'opening-seen';
const COVER = { duration: 0.46, stagger: 0.06 };
const REVEAL = { duration: 0.62, stagger: 0.07 };
// Entrances start a little after the first plate begins to lift.
const ENTRANCE_LEAD_MS = 160;

const seenBefore = () => {
  try {
    return window.sessionStorage.getItem(OPENING_SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const rememberSeen = () => {
  try {
    window.sessionStorage.setItem(OPENING_SEEN_KEY, '1');
  } catch {
    // Storage can be blocked: the opening simply plays again next time.
  }
};

/**
 * Three dark glass plates that cover the screen: they open the site on the first
 * page and slide across it between pages. The first one is in the prerendered
 * HTML, so it is on screen before any script runs.
 */
export default function LayerCurtain({ ref, names }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('opening');
  const [label, setLabel] = useState('');
  const phaseRef = useRef<Phase>('opening');
  const covering = useRef<Promise<void> | null>(null);
  const finishCover = useRef<(() => void) | null>(null);

  const panels = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('.curtain-panel') ?? []);

  const enter = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const reveal = useCallback(() => {
    const items = panels();
    if (phaseRef.current === 'idle' || phaseRef.current === 'reveal' || items.length === 0) return;
    // Asked to lift before the plates finished arriving: whoever waited for
    // them is released, and they go back up from where they are.
    covering.current = null;
    finishCover.current?.();
    finishCover.current = null;
    enter('reveal');
    holdEntrancesUntil(performance.now() + ENTRANCE_LEAD_MS);
    // The front plate leaves first, then the ones behind it.
    gsap.to([...items].reverse(), {
      yPercent: -101,
      duration: REVEAL.duration,
      ease: 'power3.inOut',
      stagger: REVEAL.stagger,
      overwrite: true,
      // The plates stay parked above the screen: the stylesheet hides them
      // while idle, and the next cover brings them back from below.
      onComplete: () => enter('idle'),
    });
  }, [enter]);

  const cover = useCallback((nextLabel: string) => {
    setLabel(nextLabel);
    if (covering.current) return covering.current;
    const items = panels();
    // The opening already covers the page, and reduced motion swaps it at once.
    if (items.length === 0 || prefersReducedMotion() || phaseRef.current === 'opening') return Promise.resolve();
    // Caught mid-lift, the plates come back from where they are.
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

  // The opening: wait for the plates to stack, then lift them off the first page.
  useEffect(() => {
    if (phaseRef.current !== 'opening') return undefined;
    // Nothing to lift: motion is reduced, or the script arrived so late that the
    // stylesheet already took the plates away.
    if (prefersReducedMotion() || performance.now() > OPENING_FAILSAFE_MS) {
      enter('idle');
      return undefined;
    }
    const wait = seenBefore() ? 0 : Math.max(0, OPENING_MIN_MS - performance.now());
    holdEntrancesUntil(performance.now() + wait + ENTRANCE_LEAD_MS);
    const timer = gsap.delayedCall(wait / 1000, () => {
      rememberSeen();
      reveal();
    });
    return () => {
      timer.kill();
    };
  }, [enter, reveal]);

  return (
    <div ref={rootRef} className="curtain" data-phase={phase} aria-hidden="true">
      <div className="curtain-panel" />
      <div className="curtain-panel" />
      <div className="curtain-panel">
        {label === '' ? (
          <div className="curtain-opening">
            <LayerStack />
            <ol className="curtain-names">
              {names.map((name, index) => <li key={name}><span>0{index + 1}</span>{name}</li>)}
            </ol>
          </div>
        ) : <p className="curtain-label">{label}</p>}
      </div>
    </div>
  );
}
