import { useState } from 'react';
import PreviewToggle from './PreviewToggle';
import { PREVIEW_SIZE, srcSetFor } from './ProjectCard';
import { useHoverPreview } from '../hooks/useHoverPreview';
import { useDictionary } from '../i18n';
import type { Project } from '../types';

/** The recording of a project at the top of its page: it plays while on screen. */
export default function ProjectPlayer({ project }: { project: Project }) {
  const t = useDictionary();
  const { preview } = project;
  const [paused, setPaused] = useState(false);
  const { videoRef, source, isPlaying, autoPlays, onPlaying, onError } = useHoverPreview(preview, { autoPlay: true, paused });
  const cover = preview?.poster ?? project.image;

  return (
    <div className="case-player work-visual" data-glass-surface>
      <img
        src={cover}
        srcSet={srcSetFor(cover)}
        sizes="(min-width: 80rem) 80rem, 100vw"
        alt={t.project.videoAlt(project.name)}
        width={PREVIEW_SIZE.width}
        height={PREVIEW_SIZE.height}
        fetchPriority="high"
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
      {autoPlays && (
        <PreviewToggle
          paused={paused}
          onToggle={() => setPaused(current => !current)}
          pauseLabel={t.projects.pause(project.name)}
          playLabel={t.projects.play(project.name)}
        />
      )}
    </div>
  );
}
