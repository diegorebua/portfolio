type Props = {
  paused: boolean;
  onToggle: () => void;
  pauseLabel: string;
  playLabel: string;
  className?: string;
};

/** Pause control for anything that plays by itself for more than a few seconds. */
export default function PreviewToggle({ paused, onToggle, pauseLabel, playLabel, className }: Props) {
  return (
    <button
      className={`preview-toggle${className ? ` ${className}` : ''}`}
      type="button"
      onClick={onToggle}
      aria-label={paused ? playLabel : pauseLabel}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false">
        {paused ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />}
      </svg>
    </button>
  );
}
