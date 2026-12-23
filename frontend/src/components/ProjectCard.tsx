import ArrowIcon from './ArrowIcon';
import { useHoverPreview } from '../hooks/useHoverPreview';
import type { Project } from '../types';

// Each WebP has a 1280w master and a 640w variant with the "-640" suffix.
const srcSetFor = (src: string) => `${src.replace(/\.webp$/, '-640.webp')} 640w, ${src} 1280w`;

const CATEGORY_LABELS: Record<Project['category'], string> = {
  frontend: 'FRONT-END',
  backend: 'BACK-END',
  fullstack: 'FULL STACK',
};

type Props = {
  project: Project;
  index: number;
  /** Projects page: adds the index line and every technology, and plays the preview on its own. */
  detailed?: boolean;
};

export default function ProjectCard({ project, index, detailed = false }: Props) {
  const { preview } = project;
  const { videoRef, source, isPlaying, start, stop, onPointerDown, onPlaying, onError } = useHoverPreview(preview, detailed);
  const playsOnDemand = preview !== undefined && !detailed;
  const cover = preview?.poster ?? project.image;
  // On the home the cards sit under a section h2; here they follow the page h1.
  const Heading = detailed ? 'h2' : 'h3';

  return (
    <article
      className="work-card"
      onMouseEnter={playsOnDemand ? start : undefined}
      onMouseLeave={playsOnDemand ? stop : undefined}
      onPointerDown={playsOnDemand ? onPointerDown : undefined}
    >
      <a
        className="work-visual"
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir ${project.title} em nova aba`}
        data-cursor="project"
        data-glass-surface
        onFocus={playsOnDemand ? start : undefined}
        onBlur={playsOnDemand ? stop : undefined}
      >
        <img
          src={cover}
          srcSet={srcSetFor(cover)}
          sizes="(min-width: 64rem) 40rem, 100vw"
          alt={`Captura do projeto ${project.title}`}
          loading={index === 0 ? 'eager' : 'lazy'}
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
        <span className="work-visual-arrow" aria-hidden="true" data-magnetic data-magnetic-strength="0.32"><ArrowIcon /></span>
      </a>
      {detailed && <div className="work-card-meta"><span>{String(index + 1).padStart(2, '0')} / PROJETO</span><span>{CATEGORY_LABELS[project.category]}</span></div>}
      <div className="work-card-heading">
        <Heading>{project.title}</Heading>
      </div>
      <p className="work-summary">{project.summary}</p>
      <div className="work-tags">{(detailed ? project.tech : project.tech.slice(0, 3)).map(tech => <span key={tech}>{tech}</span>)}</div>
    </article>
  );
}
