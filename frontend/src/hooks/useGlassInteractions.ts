import { useEffect } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';

export default function useGlassInteractions(root: RefObject<HTMLDivElement | null>, route: string) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const cleanups: Array<() => void> = [];

    // 1. Specular spotlight & luminous rim tracking across all glass surfaces.
    const surfaces = Array.from(container.querySelectorAll<HTMLElement>('[data-glass-surface]'));
    for (const surface of surfaces) {
      const handleMove = (event: PointerEvent) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
        surface.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
        surface.style.setProperty('--glass-glow-opacity', '1');
      };
      const handleLeave = () => {
        surface.style.setProperty('--glass-glow-opacity', '0');
      };
      surface.addEventListener('pointermove', handleMove, { passive: true });
      surface.addEventListener('pointerleave', handleLeave, { passive: true });
      cleanups.push(() => {
        surface.removeEventListener('pointermove', handleMove);
        surface.removeEventListener('pointerleave', handleLeave);
        surface.style.removeProperty('--glass-glow-opacity');
      });
    }

    // 2. Subtle magnetic pull on tactile Liquid Glass controls.
    const magnetics = Array.from(container.querySelectorAll<HTMLElement>('[data-magnetic]'));
    for (const element of magnetics) {
      const strength = Number(element.dataset.magneticStrength) || 0.22;
      const moveX = gsap.quickTo(element, 'x', { duration: 0.35, ease: 'power3.out' });
      const moveY = gsap.quickTo(element, 'y', { duration: 0.35, ease: 'power3.out' });

      const handleMove = (event: PointerEvent) => {
        const rect = element.getBoundingClientRect();
        const offsetX = Math.max(-9, Math.min(9, (event.clientX - (rect.left + rect.width / 2)) * strength));
        const offsetY = Math.max(-9, Math.min(9, (event.clientY - (rect.top + rect.height / 2)) * strength));
        moveX(offsetX);
        moveY(offsetY);
      };

      const handleLeave = () => {
        gsap.to(element, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      };

      element.addEventListener('pointermove', handleMove, { passive: true });
      element.addEventListener('pointerleave', handleLeave, { passive: true });
      cleanups.push(() => {
        element.removeEventListener('pointermove', handleMove);
        element.removeEventListener('pointerleave', handleLeave);
        gsap.set(element, { clearProps: 'x,y' });
      });
    }

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [root, route]);
}
