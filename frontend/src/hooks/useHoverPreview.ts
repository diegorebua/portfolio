import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { DESKTOP_QUERY, HOVER_QUERY, MOTION_QUERY, matchesQuery, savesData } from '../lib/effects';
import type { ProjectPreview } from '../types';

// Start buffering a little before the card scrolls into view, so the first
// hover plays at once.
const PRELOAD_MARGIN = '300px 0px';
// Autoplay starts once this share of the card image is on screen.
const AUTOPLAY_RATIO = 0.35;

type Trigger = 'hover' | 'touch' | 'visible';

type Options = {
  /** The video runs while it is on screen, instead of on hover or touch. */
  autoPlay?: boolean;
  /** Always use the 640px files, as the small thumbnails do. */
  small?: boolean;
  /** With autoPlay: the visitor paused it. */
  paused?: boolean;
};

// Phones and small frames get the 640px files; WebM where the browser plays it.
const pickSource = (video: HTMLVideoElement, preview: ProjectPreview, small: boolean) => {
  const webm = video.canPlayType('video/webm; codecs="vp9"') !== '';
  if (small || !matchesQuery(DESKTOP_QUERY)) return webm ? preview.webmSmall : preview.mp4Small;
  return webm ? preview.webm : preview.mp4;
};

/**
 * Plays a project recording over its poster. Visitors who prefer reduced motion
 * keep the still poster and never download the file; so do the ones saving data,
 * unless they ask for it with a hover or a touch.
 */
export function useHoverPreview(preview?: ProjectPreview, { autoPlay = false, small = false, paused = false }: Options = {}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // What is asking for playback right now, if anything.
  const trigger = useRef<Trigger | null>(null);
  const [touchedCard, setTouchedCard] = useState<HTMLElement | null>(null);
  const [source, setSource] = useState<string>();
  const [isPlaying, setIsPlaying] = useState(false);
  // Known only in the browser: it decides whether a pause button makes sense.
  const [autoPlays, setAutoPlays] = useState(false);

  useEffect(() => {
    setAutoPlays(autoPlay && preview !== undefined && matchesQuery(MOTION_QUERY) && !savesData());
  }, [autoPlay, preview]);

  const playFromStart = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    if (video.currentTime > 0) video.currentTime = 0;
    video.play().catch(() => setIsPlaying(false));
  }, []);

  const begin = useCallback((next: Trigger) => {
    const video = videoRef.current;
    if (!preview || !video || !matchesQuery(MOTION_QUERY)) return false;
    trigger.current = next;
    // Normally already buffered; otherwise the effect below starts it once set.
    if (!source) setSource(pickSource(video, preview, small));
    else playFromStart(video);
    return true;
  }, [preview, source, small, playFromStart]);

  const end = useCallback(() => {
    trigger.current = null;
    setTouchedCard(null);
    setIsPlaying(false);
    videoRef.current?.pause();
  }, []);

  // Touch playback ignores hover and focus: browsers emulate both after a tap.
  const start = useCallback(() => {
    if (trigger.current !== 'touch' && matchesQuery(HOVER_QUERY)) begin('hover');
  }, [begin]);

  const stop = useCallback(() => {
    if (trigger.current !== 'touch') end();
  }, [end]);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && matchesQuery(HOVER_QUERY)) return;
    // Swiping again over the same card must not restart the recording.
    if (trigger.current === 'touch' && videoRef.current?.paused === false) return;
    if (begin('touch')) setTouchedCard(event.currentTarget);
  }, [begin]);

  // Scrolling cancels the touch right away, so lifting the finger cannot be the
  // stop signal: play until the card leaves the screen or a touch lands elsewhere.
  useEffect(() => {
    if (!touchedCard) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) end();
    });
    observer.observe(touchedCard);
    const handleOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node && touchedCard.contains(event.target))) end();
    };
    document.addEventListener('pointerdown', handleOutside, { passive: true });
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', handleOutside);
    };
  }, [touchedCard, end]);

  // Buffer ahead of the first hover, or of autoplay. On touch screens a card that
  // plays on demand downloads nothing until it is touched.
  useEffect(() => {
    const video = videoRef.current;
    if (!preview || !video || !matchesQuery(MOTION_QUERY)) return undefined;
    if (autoPlay ? savesData() : !matchesQuery(HOVER_QUERY)) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setSource(current => current ?? pickSource(video, preview, small));
    }, { rootMargin: PRELOAD_MARGIN });
    observer.observe(video);
    return () => observer.disconnect();
  }, [preview, autoPlay, small]);

  useEffect(() => {
    const video = videoRef.current;
    if (source && video && trigger.current) playFromStart(video);
  }, [source, playFromStart]);

  // Autoplay: pause off screen, or when asked to, and resume from the same point.
  useEffect(() => {
    const video = videoRef.current;
    if (!autoPlays || !source || !video) return undefined;
    if (paused) {
      video.pause();
      return undefined;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.at(-1)?.isIntersecting) {
        video.pause();
        return;
      }
      trigger.current = 'visible';
      video.muted = true;
      video.play().catch(() => setIsPlaying(false));
    }, { threshold: AUTOPLAY_RATIO });
    observer.observe(video);
    return () => observer.disconnect();
  }, [autoPlays, source, paused]);

  // Some machines fail to decode the WebM: carry on with the MP4 instead.
  const onError = useCallback(() => {
    setIsPlaying(false);
    if (!preview) return;
    setSource(current => {
      if (current === preview.webm) return preview.mp4;
      if (current === preview.webmSmall) return preview.mp4Small;
      return current;
    });
  }, [preview]);

  // Reveal the video only once frames are actually playing, so the poster
  // never flashes to an empty box while the file loads.
  const onPlaying = useCallback(() => {
    if (trigger.current) setIsPlaying(true);
    else videoRef.current?.pause();
  }, []);

  return { videoRef, source, isPlaying, autoPlays, start, stop, onPointerDown, onPlaying, onError };
}
