import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function useSmoothScroll(pathname: string) {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateProgress = () => {
      const max = Math.max(root.scrollHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / max, 0), 1);
      root.style.setProperty('--scroll-progress', progress.toFixed(4));
    };

    if (reducedMotion.matches) {
      updateProgress();
      window.addEventListener('scroll', updateProgress, { passive: true });
      return () => {
        window.removeEventListener('scroll', updateProgress);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    const handleLenisScroll = ({ progress }: { progress: number }) => {
      root.style.setProperty('--scroll-progress', Math.min(Math.max(progress, 0), 1).toFixed(4));
      ScrollTrigger.update();
    };

    lenis.on('scroll', handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Pause smooth scrolling while the fullscreen navigation overlay is open.
    const menuObserver = new MutationObserver(() => {
      if (root.dataset.menuOpen === 'true') {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    menuObserver.observe(root, { attributes: true, attributeFilter: ['data-menu-open'] });

    const handleResize = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize, { passive: true });
    updateProgress();

    return () => {
      menuObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.style.setProperty('--scroll-progress', '0');
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);
}
