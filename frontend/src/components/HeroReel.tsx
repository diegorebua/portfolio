import { useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowIcon from './ArrowIcon';
import PreviewToggle from './PreviewToggle';
import { srcSetFor, PREVIEW_SIZE } from './ProjectCard';
import { useHoverPreview } from '../hooks/useHoverPreview';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useDictionary, useLocale } from '../i18n';
import { HOVER_QUERY, MOTION_QUERY } from '../lib/effects';
import { PATHS, projectPath } from '../routes';
import type { Project } from '../types';

type ItemProps = {
  project: Project;
  index: number;
  to: string;
  autoPlay: boolean;
  paused: boolean;
};

function ReelItem({ project, index, to, autoPlay, paused }: ItemProps) {
  const { preview } = project;
  const { videoRef, source, isPlaying, onPlaying, onError } = useHoverPreview(preview, { autoPlay, small: true, paused });
  const cover = preview?.poster ?? project.image;

  return (
    <li>
      <Link className="reel-item" to={to}>
        <span className="reel-thumb">
          <img
            src={cover.replace(/\.webp$/, '-640.webp')}
            srcSet={srcSetFor(cover)}
            sizes="(min-width: 64rem) 17rem, 50vw"
            alt=""
            width={PREVIEW_SIZE.width}
            height={PREVIEW_SIZE.height}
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
        </span>
        {/* The link is named by what it shows, so asking for it by voice works. */}
        <span className="reel-caption">
          <span>{String(index + 1).padStart(2, '0')}</span>{' '}
          {project.name}
          <span className="sr-only">: {project.tagline}</span>
        </span>
      </Link>
    </li>
  );
}

type Props = {
  projects: Project[];
  /** How many projects the projects page lists. */
  total: number;
};

/**
 * The strip at the base of the opening screen: the featured projects, moving.
 * With a mouse the recordings play by themselves, from the small files; on touch
 * screens only the posters load.
 */
export default function HeroReel({ projects, total }: Props) {
  const locale = useLocale();
  const t = useDictionary();
  const [paused, setPaused] = useState(false);
  const hasPointer = useMediaQuery(HOVER_QUERY);
  const allowsMotion = useMediaQuery(MOTION_QUERY);
  const autoPlay = hasPointer && allowsMotion;

  return (
    <div className="hero-reel">
      <div className="hero-reel-head">
        <span>{t.reel.label}</span>
        <span className="hero-reel-rule" aria-hidden="true" />
        {autoPlay && (
          <PreviewToggle
            className="preview-toggle--inline"
            paused={paused}
            onToggle={() => setPaused(current => !current)}
            pauseLabel={t.reel.pause}
            playLabel={t.reel.play}
          />
        )}
        <Link className="hero-reel-all" to={PATHS[locale].projects}>
          {t.reel.all} <span aria-hidden="true">({String(total).padStart(2, '0')})</span> <ArrowIcon direction="right" />
        </Link>
      </div>
      <ul className="hero-reel-list">
        {projects.map((project, index) => (
          <ReelItem
            key={project.id}
            project={project}
            index={index}
            to={projectPath(locale, project.slug)}
            autoPlay={autoPlay}
            paused={paused}
          />
        ))}
      </ul>
    </div>
  );
}
