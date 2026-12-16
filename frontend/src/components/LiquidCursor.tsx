import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

type CursorMode = 'default' | 'interactive' | 'project';

export default function LiquidCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CursorMode>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cursor = cursorRef.current;
    if (!cursor || !finePointer.matches || reducedMotion.matches) return;

    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.28, ease: 'power3.out' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.28, ease: 'power3.out' });

    let isShown = false;
    let currentMode: CursorMode = 'default';

    const updateMode = (target: EventTarget | null) => {
      const element = target instanceof Element ? target : null;
      let nextMode: CursorMode = 'default';
      if (element?.closest('[data-cursor="project"]')) {
        nextMode = 'project';
      } else if (element?.closest('a, button, [data-magnetic]')) {
        nextMode = 'interactive';
      }
      if (nextMode !== currentMode) {
        currentMode = nextMode;
        setMode(nextMode);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (!isShown) {
        isShown = true;
        gsap.set(cursor, { x: event.clientX, y: event.clientY });
        setVisible(true);
      } else {
        moveX(event.clientX);
        moveY(event.clientY);
      }
      updateMode(event.target);
    };

    const handleLeave = () => {
      isShown = false;
      setVisible(false);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className={`liquid-cursor is-${mode}${visible ? ' is-visible' : ''}`}
      aria-hidden="true"
    >
      <span className="liquid-cursor-label">Explorar ↗</span>
    </div>
  );
}
