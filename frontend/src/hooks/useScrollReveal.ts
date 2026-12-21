import { useEffect } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { richEffectsQuery } from '../lib/effects';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function useScrollReveal(root: RefObject<HTMLDivElement | null>, route: string) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;
    // Mobile-first: phones and tablets only get the entrance of what is already on screen.
    // Fading content in after it scrolls into view leaves blanks under the finger, and
    // clip-path masks and scrubbed parallax repaint on every frame, so they stay on desktop.
    const rich = richEffectsQuery().matches;
    const hiddenMask = rich ? { clipPath: 'inset(0 0 100% 0)' } : {};
    const shownMask = rich ? { clipPath: 'inset(0 0 0% 0)' } : {};

    const ctx = gsap.context(() => {
      const main = container.querySelector<HTMLElement>('main');

      // 1. Subtle fluid route entrance
      if (main) {
        gsap.fromTo(
          main,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' },
        );
      }

      // 2. Hero choreographed entrance + scroll-linked parallax
      const hero = container.querySelector<HTMLElement>('.home-hero');
      if (hero) {
        const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        const portrait = hero.querySelector<HTMLElement>('.hero-portrait');
        const intro = hero.querySelector<HTMLElement>('.hero-intro');
        const titleSpans = hero.querySelectorAll<HTMLElement>('.hero-title > span');
        const detail = hero.querySelector<HTMLElement>('.hero-detail');
        const footline = hero.querySelector<HTMLElement>('.hero-footline');

        if (portrait) {
          heroTl.fromTo(
            portrait,
            { opacity: 0, scale: 1.07 },
            { opacity: 1, scale: 1, duration: 1.35, ease: 'power3.out', clearProps: 'opacity' },
            0,
          );
        }
        if (intro) {
          heroTl.fromTo(
            intro,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity' },
            0.08,
          );
        }
        if (titleSpans.length) {
          heroTl.fromTo(
            titleSpans,
            { opacity: 0, yPercent: 48, ...hiddenMask },
            {
              opacity: 1,
              yPercent: 0,
              ...shownMask,
              duration: 1.05,
              stagger: 0.12,
              clearProps: 'transform,opacity,clipPath',
            },
            0.16,
          );
        }
        if (detail) {
          heroTl.fromTo(
            detail,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.85, clearProps: 'transform,opacity' },
            0.42,
          );
        }
        if (footline) {
          heroTl.fromTo(
            footline,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.75, clearProps: 'transform,opacity' },
            0.55,
          );
        }

        // Scroll-linked parallax on the Hero portrait and typography
        if (rich && portrait) {
          gsap.to(portrait, {
            yPercent: -6,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
        const heroCopy = hero.querySelector<HTMLElement>('.hero-copy');
        if (rich && heroCopy) {
          gsap.to(heroCopy, {
            y: -36,
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }

      // 3. Masked editorial heading reveals
      const maskedHeadings = Array.from(
        container.querySelectorAll<HTMLElement>(
          '.page-heading h1, .section-heading h2, .statement-text, .about-content h2, .footer-title',
        ),
      );
      for (const heading of maskedHeadings) {
        const isAboveFold = Boolean(heading.closest('.page-heading'));
        if (!rich && !isAboveFold) continue;
        gsap.fromTo(
          heading,
          { opacity: 0, y: 34, ...hiddenMask },
          {
            opacity: 1,
            y: 0,
            ...shownMask,
            duration: 0.95,
            ease: 'power4.out',
            clearProps: 'transform,opacity,clipPath',
            ...(isAboveFold
              ? { delay: 0.08 }
              : {
                  scrollTrigger: {
                    trigger: heading,
                    start: 'top 90%',
                    once: true,
                    fastScrollEnd: true,
                  },
                }),
          },
        );
      }

      // 4. Internal image parallax inside project frames and portrait
      const parallaxImages = rich
        ? Array.from(container.querySelectorAll<HTMLElement>('.work-visual img, .about-portrait-frame img'))
        : [];
      for (const image of parallaxImages) {
        const frame = image.closest<HTMLElement>('.work-visual, .about-portrait-frame');
        if (!frame) continue;
        gsap.fromTo(
          image,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      }

      // 5. Architectural scroll reveals for surfaces, rows and links
      const revealBlocks = Array.from(
        container.querySelectorAll<HTMLElement>(
          [
            '.page-heading .eyebrow',
            '.page-heading > p:last-child',
            '.project-section-index',
            '.work-card',
            '.about-portrait',
            '.about-principles',
            '.capability-intro',
            '.capability-panel',
            '.skill-group-intro',
            '.skill-row',
            '.experience-item',
            '.contact-panel',
            '.contact-social-card',
            '.statement-section .eyebrow',
            '.statement-section .text-link',
            '.home-projects-action',
            '.footer-bottom',
          ].join(', '),
        ),
      );

      for (const block of revealBlocks) {
        const isPageIntro = Boolean(block.closest('.page-heading'));
        if (!rich && !isPageIntro) continue;
        gsap.fromTo(
          block,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            ...(isPageIntro
              ? { delay: 0.18 }
              : {
                  scrollTrigger: {
                    trigger: block,
                    start: 'top 92%',
                    once: true,
                    fastScrollEnd: true,
                  },
                }),
          },
        );
      }
    }, container);

    // Keyboard navigation must never land on a hidden animated control.
    const handleFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const animatedAncestor = target.closest<HTMLElement>('.work-card, .contact-panel, .contact-social-card, .experience-item, .skill-row, .capability-panel');
      gsap.set([target, ...(animatedAncestor ? [animatedAncestor] : [])], {
        opacity: 1,
        y: 0,
        clipPath: 'none',
      });
    };
    container.addEventListener('focusin', handleFocus);

    return () => {
      container.removeEventListener('focusin', handleFocus);
      ctx.revert();
    };
  }, [root, route]);
}
