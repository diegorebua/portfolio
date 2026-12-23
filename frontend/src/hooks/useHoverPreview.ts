import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ProjectPreview } from '../types';

// Users who prefer reduced motion keep the still poster and never download the file.
const MOTION_QUERY = '(prefers-reduced-motion: no-preference)';
// With a real pointer the video follows hover; elsewhere it starts on touch.
const HOVER_QUERY = '(hover: hover) and (pointer: fine)';
// Start buffering a little before the card scrolls into view, so the first
// hover or touch plays at once.
const PRELOAD_MARGIN = '300px 0px';
// Autoplay starts once this share of the card image is on screen.
const AUTOPLAY_RATIO = 0.35;

type Trigger = 'hover' | 'touch' | 'visible';

const matches = (query: string) => window.matchMedia(query).matches;

const pickSource = (video: HTMLVideoElement, preview: ProjectPreview) =>
  video.canPlayType('video/webm; codecs="vp9"') ? preview.webm : preview.mp4;

/** With `autoPlay` the video runs while it is on screen, instead of on hover or touch. */
export function useHoverPreview(preview?: ProjectPreview, autoPlay = false) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // What is asking for playback right now, if anything.
  const trigger = useRef<Trigger | null>(null);
  const [touchedCard, setTouchedCard] = useState<HTMLElement | null>(null);
  const [source, setSource] = useState<string>();
  const [isPlaying, setIsPlaying] = useState(false);

  const playFromStart = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    if (video.currentTime > 0) video.currentTime = 0;
    video.play().catch(() => setIsPlaying(false));
  }, []);

  const begin = useCallback((next: Trigger) => {
    const video = videoRef.current;
    if (!preview || !video || !matches(MOTION_QUERY)) return false;
    trigger.current = next;
    // Normally already buffered; otherwise the effect below starts it once set.
    if (!source) setSource(pickSource(video, preview));
    else playFromStart(video);
    return true;
  }, [preview, source, playFromStart]);

  const end = useCallback(() => {
    trigger.current = null;
    setTouchedCard(null);
    setIsPlaying(false);
    videoRef.current?.pause();
  }, []);

  // Touch playback ignores hover and focus: browsers emulate both after a tap.
  const start = useCallback(() => {
    if (trigger.current !== 'touch' && matches(HOVER_QUERY)) begin('hover');
  }, [begin]);

  const stop = useCallback(() => {
    if (trigger.current !== 'touch') end();
  }, [end]);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && matches(HOVER_QUERY)) return;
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

  useEffect(() => {
    const video = videoRef.current;
    if (!preview || !video || !matches(MOTION_QUERY)) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setSource(current => current ?? pickSource(video, preview));
    }, { rootMargin: PRELOAD_MARGIN });
    observer.observe(video);
    return () => observer.disconnect();
  }, [preview]);

  useEffect(() => {
    const video = videoRef.current;
    if (source && video && trigger.current) playFromStart(video);
  }, [source, playFromStart]);

  // Autoplay: pause off screen and resume from the same point on the way back.
  useEffect(() => {
    const video = videoRef.current;
    if (!autoPlay || !source || !video) return undefined;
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
  }, [autoPlay, source]);

  // Some machines fail to decode the WebM: carry on with the MP4 instead.
  const onError = useCallback(() => {
    setIsPlaying(false);
    if (preview) setSource(current => (current === preview.webm ? preview.mp4 : current));
  }, [preview]);

  // Reveal the video only once frames are actually playing, so the poster
  // never flashes to an empty box while the file loads.
  const onPlaying = useCallback(() => {
    if (trigger.current) setIsPlaying(true);
    else videoRef.current?.pause();
  }, []);

  return { videoRef, source, isPlaying, start, stop, onPointerDown, onPlaying, onError };
}
