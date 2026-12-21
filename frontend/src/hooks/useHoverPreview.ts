import { useCallback, useEffect, useRef, useState } from 'react';
import type { ProjectPreview } from '../types';

// Only devices with a real pointer get the video; touch screens and users who
// prefer reduced motion keep the still poster and never download the file.
const PREVIEW_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
// Start buffering a little before the card scrolls into view, so the first
// hover plays at once.
const PRELOAD_MARGIN = '300px 0px';

const pickSource = (video: HTMLVideoElement, preview: ProjectPreview) =>
  video.canPlayType('video/webm; codecs="vp9"') ? preview.webm : preview.mp4;

export function useHoverPreview(preview?: ProjectPreview) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wantsPlayback = useRef(false);
  const [source, setSource] = useState<string>();
  const [isPlaying, setIsPlaying] = useState(false);

  const playFromStart = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    if (video.currentTime > 0) video.currentTime = 0;
    video.play().catch(() => setIsPlaying(false));
  }, []);

  const start = useCallback(() => {
    const video = videoRef.current;
    if (!preview || !video || !window.matchMedia(PREVIEW_QUERY).matches) return;
    wantsPlayback.current = true;
    // Normally already buffered; otherwise the effect below starts it once set.
    if (!source) setSource(pickSource(video, preview));
    else playFromStart(video);
  }, [preview, source, playFromStart]);

  const stop = useCallback(() => {
    wantsPlayback.current = false;
    setIsPlaying(false);
    videoRef.current?.pause();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!preview || !video || !window.matchMedia(PREVIEW_QUERY).matches) return undefined;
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
    if (source && video && wantsPlayback.current) playFromStart(video);
  }, [source, playFromStart]);

  // Reveal the video only once frames are actually playing, so the poster
  // never flashes to an empty box while the file loads.
  const onPlaying = useCallback(() => {
    if (wantsPlayback.current) setIsPlaying(true);
    else videoRef.current?.pause();
  }, []);

  return { videoRef, source, isPlaying, start, stop, onPlaying };
}
