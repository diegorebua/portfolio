import { useEffect } from 'react';
import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { richEffectsQuery } from '../lib/effects';
import { entranceDelay } from '../lib/entrance';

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
    // The opening and the page transitions cover the screen for a moment: the
    // entrance of what is already in view waits for them to clear.
    const hold = entranceDelay();

    const ctx = gsap.context(() => {
      const main = container.querySelector<HTMLElement>('main');

      // Plays once the element scrolls into view. Elements already in view when
      // the page arrives also wait for the screen to be clear.
      const revealOnScroll = (target: HTMLElement, from: gsap.TweenVars, to: gsap.TweenVars, start: string) => {
        const tween = gsap.fromTo(target, from, { ...to, paused: true });
        ScrollTrigger.create({
          trigger: target,
          start,
          once: true,
          fastScrollEnd: true,
          onEnter: () => {
            gsap.delayedCall(entranceDelay(), () => tween.play());
          },
        });
      };

      // 1. Subtle fluid route entrance
      if (main) {
        gsap.fromTo(
          main,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, delay: hold, ease: 'power3.out', clearProps: 'transform,opacity' },
        );
      }

      // 2. Hero choreographed entrance + scroll-linked parallax
      const hero = container.querySelector<HTMLElement>('.home-hero');
      if (hero) {
        const heroTl = gsap.timeline({ delay: hold, defaults: { ease: 'power4.out' } });
        const portrait = hero.querySelector<HTMLElement>('.hero-portrait');
        const titleSpans = hero.querySelectorAll<HTMLElement>('.hero-title > span');
        const detail = hero.querySelector<HTMLElement>('.hero-detail');
        const footline = hero.querySelector<HTMLElement>('.hero-footline');
        const reelParts = hero.querySelectorAll<HTMLElement>('.hero-reel-head, .hero-reel-list > li');

        if (portrait) {
          heroTl.fromTo(
            portrait,
            { opacity: 0, scale: 1.07 },
            { opacity: 1, scale: 1, duration: 1.35, ease: 'power3.out', clearProps: 'opacity' },
            0,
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
        if (reelParts.length) {
          heroTl.fromTo(
            reelParts,
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, clearProps: 'transform,opacity' },
            0.52,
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
        // The strip of projects leaves with the name; its own entrance runs on its parts.
        const heroFront = Array.from(hero.querySelectorAll<HTMLElement>('.hero-copy, .hero-reel'));
        if (rich && heroFront.length) {
          gsap.to(heroFront, {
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
          '.page-heading h1, .section-heading h2, .about-content h2, .footer-title',
        ),
      );
      for (const heading of maskedHeadings) {
        const isAboveFold = Boolean(heading.closest('.page-heading'));
        if (!rich && !isAboveFold) continue;
        const from = { opacity: 0, y: 34, ...hiddenMask };
        const to = {
          opacity: 1,
          y: 0,
          ...shownMask,
          duration: 0.95,
          ease: 'power4.out',
          clearProps: 'transform,opacity,clipPath',
        };
        if (isAboveFold) gsap.fromTo(heading, from, { ...to, delay: hold + 0.08 });
        else revealOnScroll(heading, from, to, 'top 90%');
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
            '.page-heading > p:not(.eyebrow)',
            '.page-jump',
            '.section-lead',
            '.project-section-index',
            '.work-card',
            '.about-portrait',
            '.about-principles',
            '.capability-intro',
            '.capability-panel',
            '.experience-item',
            '.contact-panel',
            '.contact-social-card',
            '.home-projects-action',
            '.layers-action',
            '.case-player',
            '.case-facts',
            '.case-row',
            '.case-shot',
            '.case-actions',
            '.notfound-body',
            '.footer-bottom',
          ].join(', '),
        ),
      );

      for (const block of revealBlocks) {
        const isPageIntro = Boolean(block.closest('.page-heading'));
        if (!rich && !isPageIntro) continue;
        const from = { opacity: 0, y: 26 };
        const to = { opacity: 1, y: 0, duration: 0.78, ease: 'power3.out', clearProps: 'transform,opacity' };
        if (isPageIntro) gsap.fromTo(block, from, { ...to, delay: hold + 0.18 });
        else revealOnScroll(block, from, to, 'top 92%');
      }
    }, container);

    // Keyboard navigation must never land on a hidden animated control.
    const handleFocus = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const animatedAncestor = target.closest<HTMLElement>(
        '.work-card, .contact-panel, .contact-social-card, .experience-item, .capability-panel, .page-jump, .case-facts, .case-row, .case-actions, .layers-action, .notfound-body',
      );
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
