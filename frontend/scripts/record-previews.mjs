// Records the project previews from the live sites. Each project with `preview`
// in src/content/projects.ts gets a WebM and an MP4 in two sizes (the small one
// is what screens below the desktop breakpoint download) and a poster (the
// first frame), so the still image and the video match exactly.
// File names carry a content hash, because /assets/<project>/ is served as immutable:
// a new recording gets new names, and src/content/projects.ts is updated to match.
// Requires Google Chrome and ffmpeg built with libvpx-vp9 and libx264.
// Usage: npm run previews:record [-- <project id> ...]
//        npm run previews:record -- --small [<project id> ...]
//        (only encodes the small videos again, from the published MP4)
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PROJECTS } from '../src/content/projects.ts';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const contentFile = fileURLToPath(new URL('../src/content/projects.ts', import.meta.url));
// 16 / 9.5, the same ratio as --ratio-card, so nothing is lost to cropping.
const VIEWPORT = { width: 1440, height: 855 };
const OUTPUT = { width: 1280, height: 760 };
// A quarter of the pixels, for screens below the desktop breakpoint.
const OUTPUT_SMALL = { width: 640, height: 380 };
// Constant quality (CRF) of each encoder, per size.
const QUALITY = { full: { vp9: '38', h264: '27' }, small: { vp9: '40', h264: '30' } };
const POSTER_SMALL_WIDTH = 640;
const FPS = 30;
// Long enough for a site's opening animation to finish before the first frame.
const SETTLE_MS = 6000;
// A human-like tour: a short beat on the hero, then one trackpad-style flick
// per section with a pause to let its animations play, and a smooth return to
// the top so the loop restarts seamlessly. Tall sections are scenes driven by
// the scroll, so they are travelled at a steady pace instead of skipped.
const TOUR = {
  holdTop: 400,
  flickBase: 650, // ms per flick, plus flickPerPixel for the distance travelled
  flickPerPixel: 0.55,
  flickMax: 1300,
  dwell: 1300,
  dwellLast: 1500,
  minStep: 200, // stops closer than this to the previous one are skipped
  sceneViewports: 3, // sections taller than this many screens count as scenes
  scenePerPixel: 0.55, // ms per pixel travelled inside a scene
  sceneDwell: 500,
  returnDuration: 1900,
  returnViewports: 10, // longer pages cut back to the top: the glide would be a blur
  holdEnd: 900,
};

const args = process.argv.slice(2);
const smallOnly = args.includes('--small');
const requested = new Set(args.filter(arg => arg !== '--small'));
const projects = PROJECTS.filter(project => project.preview && (requested.size === 0 || requested.has(project.id)));
if (projects.length === 0) throw new Error(`No project with a preview matches: ${[...requested].join(', ')}`);

const run = (command, args) => {
  const result = spawnSync(command, args, { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} failed:\n${result.stderr.slice(-2000)}`);
};

const publicPath = asset => {
  if (!asset.startsWith('/assets/')) throw new Error(`Unexpected asset path: ${asset}`);
  return path.join(publicDir, asset);
};

const smallVariant = asset => asset.replace(/\.webp$/, `-${POSTER_SMALL_WIDTH}.webp`);

async function recordFrames(browser, url) {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(SETTLE_MS);

    const cdp = await page.context().newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      frames.push({ data, time: metadata.timestamp, received: Date.now() / 1000 });
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined);
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEWPORT.width, maxHeight: VIEWPORT.height, everyNthFrame: 1 });

    await page.evaluate(async tour => {
      document.documentElement.style.scrollBehavior = 'auto';
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      // cubic-bezier(0.3, 0, 0.15, 1): quick push, long glide, like a trackpad flick.
      const bezier = (x1, y1, x2, y2) => progress => {
        const curve = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
        let low = 0;
        let high = 1;
        for (let index = 0; index < 24; index += 1) {
          const middle = (low + high) / 2;
          if (curve(middle, x1, x2) < progress) low = middle;
          else high = middle;
        }
        return curve((low + high) / 2, y1, y2);
      };
      const flick = bezier(0.3, 0, 0.15, 1);
      const glide = bezier(0.45, 0, 0.25, 1);
      const ride = bezier(0.3, 0.2, 0.7, 0.8);
      const tween = (from, to, duration, ease) => new Promise(resolve => {
        const start = performance.now();
        const step = now => {
          const progress = Math.min((now - start) / duration, 1);
          window.scrollTo(0, from + (to - from) * ease(progress));
          if (progress < 1) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });

      // Stop at the top of every top-level section, then at the very bottom.
      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      const clamp = top => Math.min(Math.max(top, 0), bottom);
      const sections = [...document.querySelectorAll('section, footer')]
        .filter(element => !element.parentElement?.closest('section, footer'))
        .map(element => {
          const { top, height } = element.getBoundingClientRect();
          const start = Math.round(top + window.scrollY);
          const isScene = height > window.innerHeight * tour.sceneViewports;
          return { top: clamp(start), sceneEnd: isScene ? clamp(Math.round(start + height - window.innerHeight)) : undefined };
        });
      const stops = [];
      for (const { top, sceneEnd } of [...sections, { top: bottom }].sort((a, b) => a.top - b.top)) {
        const previous = stops.at(-1)?.top ?? 0;
        if (sceneEnd === undefined && top - previous < tour.minStep) {
          if (top === bottom && stops.length > 0) stops[stops.length - 1].top = bottom;
          continue;
        }
        if (top > previous) stops.push({ top });
        if (sceneEnd !== undefined) stops.push({ top: sceneEnd, isScene: true });
      }

      window.scrollTo(0, 0);
      await wait(tour.holdTop);
      let position = 0;
      for (const [index, { top, isScene }] of stops.entries()) {
        const distance = top - position;
        if (isScene) await tween(position, top, distance * tour.scenePerPixel, ride);
        else await tween(position, top, Math.min(tour.flickBase + distance * tour.flickPerPixel, tour.flickMax), flick);
        position = top;
        if (index === stops.length - 1) await wait(tour.dwellLast);
        else if (isScene) await wait(tour.sceneDwell);
        else if (!stops[index + 1].isScene) await wait(tour.dwell);
      }
      if (position <= window.innerHeight * tour.returnViewports) {
        await tween(position, 0, tour.returnDuration, glide);
        await wait(tour.holdEnd);
      }
    }, TOUR);

    const end = Date.now() / 1000;
    await cdp.send('Page.stopScreencast');
    if (frames.length < FPS) throw new Error(`Only ${frames.length} frames captured from ${url}`);
    return { frames, end };
  } finally {
    await page.close();
  }
}

// The screencast only emits frames when the page changes, so each frame keeps
// its real on-screen duration through the concat demuxer.
function writeConcatList(workDir, { frames, end }) {
  const lines = [];
  frames.forEach((frame, index) => {
    const file = `frame-${String(index).padStart(5, '0')}.jpg`;
    writeFileSync(path.join(workDir, file), Buffer.from(frame.data, 'base64'));
    const following = frames[index + 1];
    // The page is still during the opening beat and the closing hold, so the
    // first and last frames last at most those; the first may carry the
    // timestamp of an older paint and the last one is measured on the clock it
    // arrived on.
    let duration = following ? following.time - frame.time : end - frame.received;
    if (index === 0) duration = Math.min(duration, TOUR.holdTop / 1000);
    if (!following) duration = Math.min(duration, TOUR.holdEnd / 1000);
    lines.push(`file '${file}'`, `duration ${Math.max(duration, 0.001).toFixed(4)}`);
  });
  lines.push(lines.at(-2));
  const list = path.join(workDir, 'frames.txt');
  writeFileSync(list, `${lines.join('\n')}\n`);
  return list;
}

// The JPEG frames are full range BT.601. Kept that way, the WebM fails to decode
// about half the time in Chrome on macOS, so both files use standard BT.709.
const COLOR = {
  convert: 'in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709',
  tag: 'range=limited:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
};

// One WebM and one MP4 from the same input and filter.
function encodePair(input, filter, quality, webm, mp4) {
  const common = ['-y', ...input, '-an', '-vf', filter];
  run('ffmpeg', [...common, '-c:v', 'libvpx-vp9', '-crf', quality.vp9, '-b:v', '0', '-row-mt', '1',
    '-deadline', 'good', '-cpu-used', '2', webm]);
  run('ffmpeg', [...common, '-c:v', 'libx264', '-crf', quality.h264, '-preset', 'slow', '-profile:v', 'high',
    '-movflags', '+faststart', mp4]);
}

function encodeVideos(list, output) {
  const frames = ['-f', 'concat', '-safe', '0', '-i', list];
  const filter = size => `fps=${FPS},scale=${size.width}:${size.height}:flags=lanczos:${COLOR.convert},format=yuv420p,setparams=${COLOR.tag}`;
  encodePair(frames, filter(OUTPUT), QUALITY.full, output.webm, output.mp4);
  encodePair(frames, filter(OUTPUT_SMALL), QUALITY.small, output.webmSmall, output.mp4Small);
}

// The published MP4 is already BT.709: it only has to shrink.
function encodeSmallVideos(source, output) {
  const filter = `scale=${OUTPUT_SMALL.width}:${OUTPUT_SMALL.height}:flags=lanczos,format=yuv420p,setparams=${COLOR.tag}`;
  encodePair(['-i', source], filter, QUALITY.small, output.webmSmall, output.mp4Small);
}

// Chrome encodes the WebP posters, so no extra image dependency is needed.
async function writePosters(browser, firstFrame, output) {
  const page = await browser.newPage();
  try {
    const encoded = await page.evaluate(async ({ source, sizes }) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${source}`;
      await image.decode();
      return sizes.map(({ width, height }) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, width, height);
        return canvas.toDataURL('image/webp', 0.86).split(',')[1];
      });
    }, {
      source: firstFrame.data,
      sizes: [OUTPUT, { width: POSTER_SMALL_WIDTH, height: Math.round(POSTER_SMALL_WIDTH * OUTPUT.height / OUTPUT.width) }],
    });
    writeFileSync(output.poster, Buffer.from(encoded[0], 'base64'));
    writeFileSync(smallVariant(output.poster), Buffer.from(encoded[1], 'base64'));
  } finally {
    await page.close();
  }
}

const shortHash = file => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);

// Moves the encoded files into public/ under hashed names, points
// src/content/projects.ts at them and deletes the files they replace. Only the
// keys present in `output` are published; the others stay as they are.
function publish(preview, output) {
  const folder = path.posix.dirname(preview.poster);
  const name = {
    poster: file => `preview-poster-${shortHash(file)}.webp`,
    webm: file => `preview-${shortHash(file)}.webm`,
    mp4: file => `preview-${shortHash(file)}.mp4`,
    webmSmall: file => `preview-${OUTPUT_SMALL.width}-${shortHash(file)}.webm`,
    mp4Small: file => `preview-${OUTPUT_SMALL.width}-${shortHash(file)}.mp4`,
  };
  const keys = Object.keys(name).filter(key => output[key]);
  const next = Object.fromEntries(keys.map(key => [key, `${folder}/${name[key](output[key])}`]));
  const files = keys.map(key => [output[key], preview[key], next[key]]);
  if (next.poster) files.push([smallVariant(output.poster), smallVariant(preview.poster), smallVariant(next.poster)]);
  for (const [source, , target] of files) copyFileSync(source, publicPath(target));

  let content = readFileSync(contentFile, 'utf8');
  for (const key of keys) {
    const quoted = `'${preview[key]}'`;
    if (content.split(quoted).length !== 2) throw new Error(`Expected one ${quoted} in src/content/projects.ts`);
    content = content.replace(quoted, `'${next[key]}'`);
  }
  writeFileSync(contentFile, content);

  for (const [, previous, target] of files) {
    if (previous !== target && existsSync(publicPath(previous))) rmSync(publicPath(previous));
  }
  return next;
}

if (smallOnly) {
  for (const project of projects) {
    const workDir = mkdtempSync(path.join(tmpdir(), 'portfolio-preview-'));
    try {
      const output = { webmSmall: path.join(workDir, 'preview-small.webm'), mp4Small: path.join(workDir, 'preview-small.mp4') };
      encodeSmallVideos(publicPath(project.preview.mp4), output);
      const published = publish(project.preview, output);
      console.log(`${project.preview.mp4} -> ${published.webmSmall}, ${published.mp4Small}`);
    } finally {
      rmSync(workDir, { recursive: true, force: true });
    }
  }
  process.exit(0);
}

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const project of projects) {
    const workDir = mkdtempSync(path.join(tmpdir(), 'portfolio-preview-'));
    try {
      console.log(`Recording ${project.link}`);
      const recording = await recordFrames(browser, project.link);
      const output = {
        poster: path.join(workDir, 'poster.webp'),
        webm: path.join(workDir, 'preview.webm'),
        mp4: path.join(workDir, 'preview.mp4'),
        webmSmall: path.join(workDir, 'preview-small.webm'),
        mp4Small: path.join(workDir, 'preview-small.mp4'),
      };
      encodeVideos(writeConcatList(workDir, recording), output);
      await writePosters(browser, recording.frames[0], output);
      const published = publish(project.preview, output);
      console.log(`  ${recording.frames.length} frames -> ${Object.values(published).join(', ')}`);
    } finally {
      rmSync(workDir, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
