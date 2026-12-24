import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowIcon from './ArrowIcon';
import HeadingText from './HeadingText';
import LayerStack from './LayerStack';
import PreviewToggle from './PreviewToggle';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useDictionary, useLocale } from '../i18n';
import { MOTION_QUERY, RICH_EFFECTS_QUERY } from '../lib/effects';
import { ABOUT_ANCHORS, PATHS } from '../routes';

// Three.js stays out of the main bundle: it is fetched when the section nears the screen.
const LayersScene = lazy(() => import('./LayersScene'));

type SceneState = 'waiting' | 'ready' | 'failed';

/**
 * The idea the site is built around: every project goes through the same three
 * layers. Large screens with a mouse get the plates in 3D, answering the scroll;
 * the rest get the same pile drawn with CSS, standing still.
 */
export default function LayersSection() {
  const locale = useLocale();
  const t = useDictionary();
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [nearScreen, setNearScreen] = useState(false);
  const [sceneState, setSceneState] = useState<SceneState>('waiting');
  const [paused, setPaused] = useState(false);
  const rich = useMediaQuery(RICH_EFFECTS_QUERY);
  const allowsMotion = useMediaQuery(MOTION_QUERY);
  const usesScene = rich && allowsMotion && nearScreen && sceneState !== 'failed';

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || nearScreen) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setNearScreen(true);
    }, { rootMargin: '900px 0px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, [nearScreen]);

  // The step crossing the middle of the screen picks the plate in focus.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !rich) return undefined;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) setActive(Number(entry.target.dataset.layer));
      }
    }, { rootMargin: '-50% 0px -50% 0px' });
    section.querySelectorAll('.layers-step').forEach(step => observer.observe(step));
    return () => observer.disconnect();
  }, [rich]);

  const handleReady = useCallback(() => setSceneState('ready'), []);
  const handleFail = useCallback(() => setSceneState('failed'), []);

  return (
    <section ref={sectionRef} className="home-layers" aria-labelledby="layers-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t.layers.eyebrow}</p>
            <h2 id="layers-title"><HeadingText heading={t.layers.title} /></h2>
          </div>
          <p className="section-lead">{t.layers.lead}</p>
        </div>

        <div className="layers-body layout-grid layout-grid--layers">
          <ol className={`layers-steps${rich ? ' is-tracking' : ''}`}>
            {t.capabilities.map((group, index) => (
              <li className={`layers-step${active === index ? ' is-active' : ''}`} key={group.id} data-layer={index}>
                <span className="eyebrow">{group.eyebrow}</span>
                <h3>{group.titlePrefix}<em className="editorial-serif">{group.titleEmphasis}</em></h3>
                <p>{group.summary}</p>
                <ul className="layers-pillars">
                  {group.pillars.map(pillar => <li key={pillar}>{pillar}</li>)}
                </ul>
              </li>
            ))}
          </ol>

          <div className={`layers-stage${usesScene && sceneState === 'ready' ? ' has-scene' : ''}`}>
            <LayerStack detailed active={rich ? active : undefined} />
            {usesScene && (
              <Suspense fallback={null}>
                <LayersScene active={active} paused={paused} onReady={handleReady} onFail={handleFail} />
              </Suspense>
            )}
            {usesScene && sceneState === 'ready' && (
              <PreviewToggle
                className="layers-toggle"
                paused={paused}
                onToggle={() => setPaused(current => !current)}
                pauseLabel={t.layers.pause}
                playLabel={t.layers.play}
              />
            )}
          </div>
        </div>

        <div className="layers-action">
          <Link className="text-link" to={`${PATHS[locale].about}#${ABOUT_ANCHORS[locale].capabilities}`} data-glass-surface data-magnetic>
            {t.layers.cta} <span aria-hidden="true"><ArrowIcon direction="right" /></span>
          </Link>
        </div>
      </div>
    </section>
  );
}
