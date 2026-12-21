import { Children, useEffect, useLayoutEffect, useRef } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import gsap from 'gsap';

export type SwapDirection = 'next' | 'prev';

type Props = {
  /** Index of the card shown in front. */
  active: number;
  /** Direction of the last change, which decides the swap choreography. */
  direction: SwapDirection;
  /** Called when a back card is clicked, with that card's index. */
  onSelect: (index: number) => void;
  /** Called when the front card is dragged past the threshold: left is "next", right is "prev". */
  onSwipe?: (direction: SwapDirection) => void;
  /** Animation speed multiplier; 0.6 slows every move to 60%. */
  speed?: number;
  /** Depth step between stacked cards, in px. */
  depth?: number;
  /** Horizontal and vertical offsets between stacked cards, as a share of the card width. */
  offsetX?: number;
  offsetY?: number;
  skew?: number;
  /** Card width / height; matches --ratio-preview by default. */
  cardRatio?: number;
  label: string;
  children: ReactNode;
};

type Slot = { x: number; y: number; z: number; zIndex: number; opacity: number };

type Drag = { pointerId: number; startX: number; startY: number; originX: number; dx: number; moved: boolean };

const BASE_DURATION = 0.42;
// Pixels before a press becomes a drag, and the share of the card width that commits a swipe.
const DRAG_SLOP = 6;
const SWIPE_THRESHOLD = 0.18;

/**
 * Stack of cards in perspective. The front card drops out and returns to the
 * back of the stack ("next"), or the last card rises to the front ("prev").
 * Only transform and opacity animate, so the motion stays on the compositor.
 */
export default function CardSwap({
  active,
  direction,
  onSelect,
  onSwipe,
  speed = 0.6,
  depth = 110,
  offsetX = 0.12,
  offsetY = 0.12,
  skew = 6,
  cardRatio = 16 / 8.5,
  label,
  children,
}: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const previousActive = useRef(active);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const cards = Children.toArray(children);
  const count = cards.length;

  // Stack position of each card: 0 is the front.
  const positionOf = (index: number, front: number) => (index - front + count) % count;

  const slotFor = (position: number): Slot => {
    const width = stageRef.current?.querySelector<HTMLElement>('.card-swap-card')?.offsetWidth ?? 0;
    return {
      x: position * width * offsetX,
      y: -position * width * offsetY,
      z: -position * depth,
      zIndex: (count - position) * 2,
      opacity: 1,
    };
  };

  const place = (front: number) => {
    cardRefs.current.forEach((card, index) => {
      if (card) gsap.set(card, { ...slotFor(positionOf(index, front)), skewY: skew });
    });
  };

  // First placement and every resize: snap the stack to its slots.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    place(previousActive.current);
    const observer = new ResizeObserver(() => {
      if (!timeline.current?.isActive()) place(previousActive.current);
    });
    observer.observe(stage);
    return () => observer.disconnect();
    // place depends on refs and layout props only; re-run when they change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, depth, offsetX, offsetY, skew]);

  // Layout effect: a swap committed by a drag must leave the dragged position
  // before the next paint, or the card flashes where the pointer let it go.
  useLayoutEffect(() => {
    const from = previousActive.current;
    if (from === active) return;
    previousActive.current = active;
    timeline.current?.progress(1).kill();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      place(active);
      return;
    }

    const stage = stageRef.current;
    const cardHeight = stage?.querySelector<HTMLElement>('.card-swap-card')?.offsetHeight ?? 0;
    const duration = BASE_DURATION / speed;
    const stagger = 0.05 / speed;
    const drop = cardHeight * 0.55;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration } });

    if (direction === 'next') {
      // Every step forward is one card moving from the front to the back.
      const steps = (active - from + count) % count;
      for (let step = 0; step < steps; step += 1) {
        const front = (from + step) % count;
        const leaving = cardRefs.current[front];
        const at = step * duration * 0.7;
        if (!leaving) continue;
        const back = slotFor(count - 1);
        tl.set(leaving, { zIndex: count * 2 + 1 }, at);
        tl.to(leaving, { y: drop, opacity: 0, ease: 'power2.in', duration: duration * 0.8 }, at);
        cardRefs.current.forEach((card, index) => {
          if (!card || index === front) return;
          const position = positionOf(index, front) - 1;
          const { x, y, z, zIndex } = slotFor(position);
          tl.set(card, { zIndex }, at);
          tl.to(card, { x, y, z }, at + duration * 0.35 + position * stagger);
        });
        tl.set(leaving, { zIndex: 0, x: back.x, z: back.z, y: back.y + drop * 0.35 }, at + duration * 0.8);
        tl.to(leaving, { y: back.y, opacity: 1 }, at + duration * 0.8);
        tl.set(leaving, { zIndex: back.zIndex }, at + duration * 0.8 + duration);
      }
    } else {
      // Going back, the last card rises from below to the front.
      const steps = (from - active + count) % count;
      for (let step = 0; step < steps; step += 1) {
        const front = (from - step + count) % count;
        const rising = (front - 1 + count) % count;
        const card = cardRefs.current[rising];
        const at = step * duration * 0.7;
        if (!card) continue;
        const target = slotFor(0);
        tl.to(card, { opacity: 0, duration: duration * 0.4, ease: 'power1.in' }, at);
        tl.set(card, { zIndex: count * 2 + 1, x: target.x, z: target.z, y: target.y + drop }, at + duration * 0.4);
        tl.to(card, { y: target.y, opacity: 1 }, at + duration * 0.4);
        cardRefs.current.forEach((other, index) => {
          if (!other || index === rising) return;
          const position = positionOf(index, front) + 1;
          const { x, y, z, zIndex } = slotFor(Math.min(position, count - 1));
          tl.set(other, { zIndex }, at);
          tl.to(other, { x, y, z }, at + position * stagger);
        });
        tl.set(card, { zIndex: target.zIndex }, at + duration * 1.4);
      }
    }
    timeline.current = tl;
    // Animate only when the active card changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => () => {
    timeline.current?.kill();
  }, []);

  // Drag the front card sideways: past the threshold it swipes, otherwise it
  // springs back. Vertical movement is left to the page scroll (touch-action: pan-y).
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>, index: number) => {
    suppressClick.current = false;
    if (!onSwipe || count < 2 || index !== active) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    timeline.current?.progress(1);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: slotFor(0).x,
      dx: 0,
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.moved) {
      if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      current.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.classList.add('is-dragging');
    }
    current.dx = dx;
    gsap.set(event.currentTarget, { x: current.originX + dx, rotation: dx * 0.015 });
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    if (!current.moved) return;
    const card = event.currentTarget;
    card.classList.remove('is-dragging');
    if (card.hasPointerCapture(event.pointerId)) card.releasePointerCapture(event.pointerId);
    // A drag ends with a click on the link underneath; swallow it.
    suppressClick.current = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const settle = reducedMotion ? 0 : 1;
    gsap.to(card, { rotation: 0, duration: 0.3 * settle, ease: 'power3.out' });
    if (!cancelled && Math.abs(current.dx) > card.offsetWidth * SWIPE_THRESHOLD) {
      onSwipe?.(current.dx < 0 ? 'next' : 'prev');
    } else {
      gsap.to(card, { x: current.originX, duration: 0.45 * settle, ease: 'power3.out' });
    }
  };

  // Size the stage so the whole fanned stack fits its width: the front card
  // plus every offset step to the right and upwards.
  const spreadX = (count - 1) * offsetX;
  const spreadY = (count - 1) * offsetY;
  const stageStyle = {
    '--swap-card-width': `${100 / (1 + spreadX)}%`,
    '--swap-stage-ratio': `${(1 + spreadX) / (1 / cardRatio + spreadY)}`,
  } as CSSProperties;

  return (
    <div className="card-swap" role="group" aria-roledescription="carrossel" aria-label={label} style={stageStyle}>
      <div ref={stageRef} className="card-swap-stage">
        {cards.map((card, index) => {
          const isFront = index === active;
          return (
            // Back cards repeat content from the details panel: hidden from
            // assistive tech, their links inert, but the card itself stays
            // clickable to bring it forward.
            <div
              key={index}
              ref={element => { cardRefs.current[index] = element; }}
              className={`card-swap-card${isFront ? ' is-front' : ''}`}
              aria-hidden={!isFront}
              onClick={isFront ? undefined : () => onSelect(index)}
              onClickCapture={event => {
                if (!suppressClick.current) return;
                suppressClick.current = false;
                event.preventDefault();
                event.stopPropagation();
              }}
              onPointerDown={event => handlePointerDown(event, index)}
              onPointerMove={handlePointerMove}
              onPointerUp={event => endDrag(event, false)}
              onPointerCancel={event => endDrag(event, true)}
              onDragStart={event => event.preventDefault()}
            >
              <div className="card-swap-content" inert={!isFront}>{card}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
