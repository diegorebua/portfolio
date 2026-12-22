import ArrowIcon from './ArrowIcon';
import { useState } from 'react';
import { useHoverPreview } from '../hooks/useHoverPreview';
import type { Project } from '../types';

// Each WebP has a 1280w master and a 640w variant with the "-640" suffix.
const smallVariant = (src: string) => src.replace(/\.webp$/, '-640.webp');
const srcSetFor = (src: string) => `${smallVariant(src)} 640w, ${src} 1280w`;

type Props = {
  project: Project;
  index: number;
  compact?: boolean;
};

export default function ProjectCard({ project, index, compact = false }: Props) {
  const images = project.images?.length ? project.images : [project.image];
  const [activeImage, setActiveImage] = useState(0);
  // The scroll recording only plays in the compact home cards.
  const preview = compact ? project.preview : undefined;
  const { videoRef, source, isPlaying, start, stop, onPointerDown, onPlaying } = useHoverPreview(preview);
  const cover = preview?.poster ?? images[activeImage];

  return (
    <article
      className={`work-card${compact ? ' work-card-compact' : ''}`}
      onMouseEnter={preview ? start : undefined}
      onMouseLeave={preview ? stop : undefined}
      onPointerDown={preview ? onPointerDown : undefined}
    >
      {!compact && <div className="work-card-meta"><span>{String(index + 1).padStart(2, '0')} / PROJETO</span><span>FULL STACK</span></div>}
      <a
        className="work-visual"
        href={project.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir ${project.title} em nova aba`}
        data-cursor="project"
        data-glass-surface
        onFocus={preview ? start : undefined}
        onBlur={preview ? stop : undefined}
      >
        <img
          key={cover}
          className={!compact && images.length > 1 ? 'work-gallery-image' : undefined}
          src={cover}
          srcSet={srcSetFor(cover)}
          sizes={compact ? '(min-width: 64rem) 40rem, 100vw' : '(min-width: 80rem) 80rem, 100vw'}
          alt={preview ? `Captura do projeto ${project.title}` : `Captura ${activeImage + 1} de ${images.length} do projeto ${project.title}`}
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
          />
        )}
        <span className="work-visual-arrow" aria-hidden="true" data-magnetic data-magnetic-strength="0.32"><ArrowIcon /></span>
      </a>
      <div className="work-card-heading">
        <h3>{project.title}</h3>
      </div>
      {compact && <p className="work-summary">{project.summary}</p>}
      {!compact && <p className="work-description">{project.description}</p>}
      <div className="work-tags">{project.tech.slice(0, compact ? 3 : undefined).map(tech => <span key={tech}>{tech}</span>)}</div>
      {!compact && images.length > 1 && (
        <div className="work-gallery" role="group" aria-label={`Imagens de ${project.title}`} data-glass-surface>
          {images.map((image, imageIndex) => (
            <button
              key={image}
              type="button"
              className={activeImage === imageIndex ? 'is-active' : ''}
              onClick={() => setActiveImage(imageIndex)}
              aria-label={`Mostrar imagem ${imageIndex + 1} de ${images.length}`}
              aria-pressed={activeImage === imageIndex}
            >
              <img src={smallVariant(image)} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
