import { useCallback, useEffect, useRef, useState } from 'react';
import ArrowIcon from '../components/ArrowIcon';
import CardSwap from '../components/CardSwap';
import type { SwapDirection } from '../components/CardSwap';
import { PROJECTS } from '../constants';

// Interval between automatic swaps; paused while the visitor interacts.
const SWAP_DELAY = 6000;

// Each WebP has a 1280w master and a 640w variant with the "-640" suffix.
const srcSetFor = (src: string) => `${src.replace(/\.webp$/, '-640.webp')} 640w, ${src} 1280w`;
const pad = (value: number) => String(value).padStart(2, '0');

export default function ProjectsView() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<SwapDirection>('next');
  const [paused, setPaused] = useState(false);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const count = PROJECTS.length;
  const project = PROJECTS[active];

  const goTo = useCallback((index: number, nextDirection: SwapDirection) => {
    setDirection(nextDirection);
    setActive((index + count) % count);
  }, [count]);
  const next = useCallback(() => goTo(active + 1, 'next'), [active, goTo]);
  const previous = useCallback(() => goTo(active - 1, 'prev'), [active, goTo]);

  // Autoplay only with motion allowed, the showcase on screen and the tab visible.
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showcase = showcaseRef.current;
    if (reducedMotion || paused || count < 2 || !showcase) return;
    let visible = false;
    let timer = 0;
    const schedule = () => {
      window.clearTimeout(timer);
      if (visible && document.visibilityState === 'visible') timer = window.setTimeout(next, SWAP_DELAY);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.35 });
    observer.observe(showcase);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [count, next, paused]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
  };

  return (
    <section className="page container" aria-labelledby="projects-title">
      <header className="page-heading">
        <p className="eyebrow">PORTFÓLIO / 01</p>
        <h1 id="projects-title">Projetos</h1>
        <p>Uma seleção de produtos que construí, do conceito à entrega. Interfaces claras, sistemas confiáveis e atenção ao que importa.</p>
      </header>

      <div
        ref={showcaseRef}
        className="project-showcase layout-grid layout-grid--showcase"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
        onKeyDown={handleKeyDown}
      >
        <CardSwap
          active={active}
          direction={direction}
          onSelect={index => goTo(index, 'next')}
          onSwipe={swipe => (swipe === 'next' ? next() : previous())}
          label="Projetos em destaque"
        >
          {PROJECTS.map((item, index) => (
            <a
              key={item.id}
              className="project-swap-card"
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ${item.title} em nova aba`}
              data-cursor="project"
            >
              <img
                src={item.image}
                srcSet={srcSetFor(item.image)}
                sizes="(min-width: 64rem) 44rem, 92vw"
                alt={`Captura do projeto ${item.title}`}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <span className="project-swap-caption">
                <span>{pad(index + 1)} / PROJETO</span>
                <strong>{item.title}</strong>
              </span>
              <span className="project-swap-arrow" aria-hidden="true"><ArrowIcon /></span>
            </a>
          ))}
        </CardSwap>

        <div className="project-details" aria-live="polite">
          <div className="work-card-meta"><span>{pad(active + 1)} / {pad(count)}</span><span>FULL STACK</span></div>
          <h2>{project.title}</h2>
          <p className="work-description">{project.description}</p>
          <div className="work-tags">{project.tech.map(tech => <span key={tech}>{tech}</span>)}</div>
        </div>
      </div>
    </section>
  );
}
