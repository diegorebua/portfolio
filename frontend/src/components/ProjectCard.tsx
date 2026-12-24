import { useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowIcon from './ArrowIcon';
import PreviewToggle from './PreviewToggle';
import { useHoverPreview } from '../hooks/useHoverPreview';
import { useDictionary, useLocale } from '../i18n';
import { projectPath } from '../routes';
import type { Project } from '../types';

// Each WebP has a 1280w master and a 640w variant with the "-640" suffix.
export const srcSetFor = (src: string) => `${src.replace(/\.webp$/, '-640.webp')} 640w, ${src} 1280w`;
// Every recording and poster is 1280 x 760, the --ratio-card proportion.
export const PREVIEW_SIZE = { width: 1280, height: 760 } as const;

type Props = {
  project: Project;
  index: number;
  /** Projects page: adds the index line and every technology, and plays the preview on its own. */
  detailed?: boolean;
};

export default function ProjectCard({ project, index, detailed = false }: Props) {
  const locale = useLocale();
  const t = useDictionary().projects;
  const { preview } = project;
  const [paused, setPaused] = useState(false);
  const { videoRef, source, isPlaying, autoPlays, start, stop, onPointerDown, onPlaying, onError } = useHoverPreview(preview, { autoPlay: detailed, paused });
  const playsOnDemand = preview !== undefined && !detailed;
  const cover = preview?.poster ?? project.image;
  const to = projectPath(locale, project.slug);
  // On the home the cards sit under a section h2; here they follow the page h1.
  const Heading = detailed ? 'h2' : 'h3';

  return (
    <article
      className="work-card"
      onMouseEnter={playsOnDemand ? start : undefined}
      onMouseLeave={playsOnDemand ? stop : undefined}
      onPointerDown={playsOnDemand ? onPointerDown : undefined}
    >
      <div className="work-visual" data-glass-surface>
        <Link
          className="work-visual-link"
          to={to}
          aria-label={t.open(project.title)}
          data-cursor="project"
          onFocus={playsOnDemand ? start : undefined}
          onBlur={playsOnDemand ? stop : undefined}
        >
          <img
            src={cover}
            srcSet={srcSetFor(cover)}
            sizes="(min-width: 64rem) 40rem, 100vw"
            alt={t.imageAlt(project.title)}
            width={PREVIEW_SIZE.width}
            height={PREVIEW_SIZE.height}
            // Only the first card of the projects page starts on screen.
            loading={detailed && index === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
          {preview && (
            <video
              ref={videoRef}
              className={`work-preview${isPlaying ? ' is-playing' : ''}`}
              src={source}
              muted
              loop
              playsInline
              preload={source ? 'auto' : 'none'}
              disablePictureInPicture
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={onPlaying}
              onError={onError}
            />
          )}
          <span className="work-visual-arrow" aria-hidden="true" data-magnetic data-magnetic-strength="0.32"><ArrowIcon direction="right" /></span>
        </Link>
        {autoPlays && (
          <PreviewToggle
            paused={paused}
            onToggle={() => setPaused(current => !current)}
            pauseLabel={t.pause(project.name)}
            playLabel={t.play(project.name)}
          />
        )}
      </div>
      {detailed && <div className="work-card-meta"><span>{String(index + 1).padStart(2, '0')} / {t.index}</span><span>{t.categories[project.category]}</span></div>}
      <div className="work-card-heading">
        <Heading><Link to={to} tabIndex={-1}>{project.title}</Link></Heading>
      </div>
      <p className="work-summary">{project.summary}</p>
      <div className="work-tags">{(detailed ? project.tech : project.tech.slice(0, 3)).map(tech => <span key={tech}>{tech}</span>)}</div>
    </article>
  );
}
