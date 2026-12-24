import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  Shape,
  SphereGeometry,
  WebGLRenderer,
} from 'three';
import { LAYER_PATTERNS, PATTERN_BOX, type Primitive } from '../content/layers';

type Props = {
  /** Plate in focus, counted from the top one. */
  active: number;
  paused: boolean;
  onReady: () => void;
  onFail: () => void;
};

type Point = [number, number];

// World units. The plates keep the 160 x 100 proportion of the line art.
const PLATE = { width: 3.6, depth: 2.25, thickness: 0.09, radius: 0.2, bevel: 0.014 };
const STROKE_WIDTH = 0.026;
// What the plates bend and tint: the dark of the page, never drawn on screen.
const SURROUND = '#0a0a0b';
type StudioLight = {
  brightness: number;
  size: [number, number];
  position: [number, number, number];
  /** Fades to nothing towards its edges. */
  soft?: boolean;
};

// Photo studio around the plates. Each panel faces the pile, and all the light
// on the glass is their reflection.
const STUDIO_LIGHTS: StudioLight[] = [
  // Wide and dim, behind: the sheen that drifts over the faces.
  { brightness: 0.6, size: [14, 9], position: [-1.5, 7.5, -8.5], soft: true },
  // Low behind the pile: these only show on the bevelled edges.
  { brightness: 9, size: [0.8, 6], position: [-8, 1.2, -4] },
  { brightness: 6, size: [5, 0.6], position: [7.5, 0.4, -5] },
  // Above the reader: the front bevels.
  { brightness: 5, size: [5, 1.2], position: [1, 8.5, 5] },
  // Below, on each side: the thin sides of the plates.
  { brightness: 4, size: [5, 3], position: [-8.1, -5.1, 2.8] },
  { brightness: 2.5, size: [5, 3], position: [8.1, -5.1, -2.8] },
];
const LINE_DIM = new Color('#4b5460');
const LINE_BRIGHT = new Color('#f4f7fb');
// Distance between plates: closed while the section arrives, open once it is in place.
const GAP = { closed: 0.2, open: 0.74 };
const MAX_PIXEL_RATIO = 1.75;

const toWorld = ([x, y]: Point): Point => [
  (x / PATTERN_BOX.width - 0.5) * PLATE.width,
  (y / PATTERN_BOX.height - 0.5) * PLATE.depth,
];

const arc = (cx: number, cy: number, radius: number, from: number, to: number, steps: number): Point[] =>
  Array.from({ length: steps + 1 }, (_, index) => {
    const angle = from + ((to - from) * index) / steps;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as Point;
  });

function outlineOf(primitive: Primitive): { points: Point[]; closed: boolean } {
  if (primitive.kind === 'line') return { points: primitive.points, closed: false };
  if (primitive.kind === 'circle') {
    return { points: arc(primitive.cx, primitive.cy, primitive.r, 0, Math.PI * 2, 40).slice(0, -1), closed: true };
  }
  const { x, y, w, h, r = 0 } = primitive;
  if (r === 0) return { points: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true };
  const quarter = Math.PI / 2;
  return {
    points: [
      ...arc(x + w - r, y + r, r, -quarter, 0, 6),
      ...arc(x + w - r, y + h - r, r, 0, quarter, 6),
      ...arc(x + r, y + h - r, r, quarter, Math.PI, 6),
      ...arc(x + r, y + r, r, Math.PI, Math.PI + quarter, 6),
    ],
    closed: true,
  };
}

// The line art becomes flat geometry lying on the plate: a quad per segment,
// with square ends so corners meet, and a fan for the filled shapes.
function patternGeometry(primitives: Primitive[]): BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const half = STROKE_WIDTH / 2;

  for (const primitive of primitives) {
    const { points: raw, closed } = outlineOf(primitive);
    const points = raw.map(toWorld);
    const filled = primitive.kind !== 'line' && primitive.fill === true;

    if (filled) {
      const base = positions.length / 3;
      const centerX = points.reduce((sum, point) => sum + point[0], 0) / points.length;
      const centerZ = points.reduce((sum, point) => sum + point[1], 0) / points.length;
      positions.push(centerX, 0, centerZ);
      for (const [x, z] of points) positions.push(x, 0, z);
      points.forEach((_, index) => indices.push(base, base + 1 + index, base + 1 + ((index + 1) % points.length)));
      continue;
    }

    const segments = closed ? points.length : points.length - 1;
    for (let index = 0; index < segments; index += 1) {
      const [ax, az] = points[index];
      const [bx, bz] = points[(index + 1) % points.length];
      const length = Math.hypot(bx - ax, bz - az);
      if (length === 0) continue;
      const ux = ((bx - ax) / length) * half;
      const uz = ((bz - az) / length) * half;
      const base = positions.length / 3;
      positions.push(
        ax - ux - uz, 0, az - uz + ux,
        ax - ux + uz, 0, az - uz - ux,
        bx + ux + uz, 0, bz + uz - ux,
        bx + ux - uz, 0, bz + uz + ux,
      );
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  return geometry;
}

function plateGeometry(): BufferGeometry {
  const { width, depth, thickness, radius, bevel } = PLATE;
  const x = -width / 2;
  const y = -depth / 2;
  const quarter = Math.PI / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -quarter, 0, false);
  shape.lineTo(x + width, y + depth - radius);
  shape.absarc(x + width - radius, y + depth - radius, radius, 0, quarter, false);
  shape.lineTo(x + radius, y + depth);
  shape.absarc(x + radius, y + depth - radius, radius, quarter, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI + quarter, false);

  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  // The shape is drawn standing up; lay it flat and centre it.
  geometry.rotateX(-quarter);
  geometry.center();
  return geometry;
}

// A light panel that is brightest in the middle and gone at the edges.
function softPanelGeometry(): BufferGeometry {
  const geometry = new PlaneGeometry(1, 1, 16, 16);
  const position = geometry.getAttribute('position');
  const colors: number[] = [];
  for (let index = 0; index < position.count; index += 1) {
    const distance = Math.min(1, Math.hypot(position.getX(index), position.getY(index)) * 2);
    const level = (1 - distance * distance) ** 2;
    colors.push(level, level, level);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

const damp = (current: number, target: number, rate: number, delta: number) =>
  current + (target - current) * (1 - Math.exp(-rate * delta));

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(Math.max((value - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
};

/**
 * The three glass plates, in real time. Loaded on demand and only on large
 * screens with a mouse: everywhere else the CSS stack stands in for it.
 */
export default function LayersScene({ active, paused, onReady, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const pausedRef = useRef(paused);
  // Set by the scene once it runs: redraws after a change made while paused.
  const refreshRef = useRef<() => void>(() => undefined);
  const callbacks = useRef({ onReady, onFail });

  useEffect(() => {
    callbacks.current = { onReady, onFail };
  }, [onReady, onFail]);

  useEffect(() => {
    activeRef.current = active;
    pausedRef.current = paused;
    refreshRef.current();
  }, [active, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    const section = canvas?.closest<HTMLElement>('section');
    if (!canvas || !stage || !section) return undefined;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      callbacks.current.onFail();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;

    const scene = new Scene();
    const disposables: Array<{ dispose: () => void }> = [];

    // The reflections come from a small studio of light panels, rendered once
    // into an environment map.
    const studio = new Scene();
    const panelGeometry = new PlaneGeometry(1, 1);
    const softGeometry = softPanelGeometry();
    for (const { brightness, size, position, soft = false } of STUDIO_LIGHTS) {
      const light = new MeshBasicMaterial({ color: new Color().setScalar(brightness), side: DoubleSide, vertexColors: soft });
      const panel = new Mesh(soft ? softGeometry : panelGeometry, light);
      panel.scale.set(size[0], size[1], 1);
      panel.position.set(...position);
      panel.lookAt(0, 0, 0);
      studio.add(panel);
      disposables.push(light);
    }
    const pmrem = new PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, 0.035);
    scene.environment = environment.texture;
    disposables.push(panelGeometry, softGeometry, pmrem, environment);

    // The canvas stays transparent, so the page shows around the plates. Glass
    // still needs something to bend: this dark shell is drawn only into the
    // picture three takes for refraction, never on screen.
    const surroundGeometry = new SphereGeometry(18, 24, 16);
    const surroundMaterial = new MeshBasicMaterial({ color: SURROUND, side: BackSide, depthWrite: false, toneMapped: false });
    const surround = new Mesh(surroundGeometry, surroundMaterial);
    surround.onBeforeRender = current => {
      surroundMaterial.colorWrite = current.getRenderTarget() !== null;
    };
    scene.add(surround);
    disposables.push(surroundGeometry, surroundMaterial);

    const camera = new PerspectiveCamera(30, 1, 0.1, 60);
    const stack = new Group();
    scene.add(stack);

    const glassGeometry = plateGeometry();
    disposables.push(glassGeometry);
    const plates = LAYER_PATTERNS.map(pattern => {
      const glass = new MeshPhysicalMaterial({
        color: '#ffffff',
        roughness: 0.03,
        metalness: 0,
        transmission: 1,
        thickness: 0.3,
        ior: 1.46,
        dispersion: 0.5,
        attenuationColor: new Color('#b4c1d2'),
        attenuationDistance: 1.6,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
      });
      const lines = new MeshBasicMaterial({ color: LINE_DIM.clone(), side: DoubleSide, toneMapped: false });
      const art = patternGeometry(pattern.primitives);
      const etched = new Mesh(art, lines);
      // Printed under the glass, so each plate bends its own drawing.
      etched.position.y = -PLATE.thickness / 2 - 0.004;
      const group = new Group();
      group.add(new Mesh(glassGeometry, glass), etched);
      stack.add(group);
      disposables.push(glass, lines, art);
      return { group, lines, shift: 0, glow: 0 };
    });

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let gap = GAP.closed;
    let progress = 0;
    let time = 0;
    let frame = 0;
    let last = 0;
    let onScreen = false;
    let ready = false;

    const measure = () => {
      const { top, height } = section.getBoundingClientRect();
      const viewport = window.innerHeight;
      progress = Math.min(Math.max((viewport - top) / (height + viewport), 0), 1);
    };

    // `delta` in seconds. A large one lands every value on its target at once.
    const update = (delta: number) => {
      measure();
      const focus = activeRef.current;
      gap = damp(gap, GAP.closed + (GAP.open - GAP.closed) * smoothstep(0.16, 0.38, progress), 5, delta);
      pointer.x = damp(pointer.x, pointer.targetX, 3.2, delta);
      pointer.y = damp(pointer.y, pointer.targetY, 3.2, delta);
      plates.forEach((plate, index) => {
        const isActive = index === focus;
        plate.shift = damp(plate.shift, isActive ? 1 : 0, 6, delta);
        plate.glow = damp(plate.glow, isActive ? 1 : 0, 7, delta);
        // The plate in focus slides out of the pile, towards the reader.
        plate.group.position.set(plate.shift * 0.36, (1 - index) * gap + plate.shift * 0.05, plate.shift * 0.2);
        plate.lines.color.copy(LINE_DIM).lerp(LINE_BRIGHT, plate.glow);
      });
      stack.rotation.y = -0.62 + pointer.x * 0.2 + Math.sin(time * 0.42) * 0.045;
      stack.rotation.x = pointer.y * 0.07 + Math.sin(time * 0.31) * 0.018;
      stack.position.y = Math.sin(time * 0.55) * 0.035;
    };

    const draw = () => {
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        callbacks.current.onReady();
      }
    };

    const tick = (now: number) => {
      frame = window.requestAnimationFrame(tick);
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += delta;
      update(delta);
      draw();
    };

    const stop = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const start = () => {
      if (frame || !onScreen || document.hidden || pausedRef.current) return;
      last = performance.now();
      frame = window.requestAnimationFrame(tick);
    };

    // Paused, the scene still answers the scroll, one still frame at a time.
    const drawStill = () => {
      if (frame || !onScreen) return;
      update(1000);
      draw();
    };

    refreshRef.current = () => {
      if (pausedRef.current) {
        stop();
        drawStill();
      } else {
        start();
      }
    };

    const resize = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Back away on narrow stages so the open pile always fits.
      const distance = 9.4 / Math.min(1, camera.aspect * 0.92);
      camera.position.set(0, distance * 0.52, distance * 0.86);
      camera.lookAt(0, 0.05, 0);
      camera.updateProjectionMatrix();
      drawStill();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const rect = stage.getBoundingClientRect();
      pointer.targetX = Math.min(Math.max((event.clientX - (rect.left + rect.width / 2)) / window.innerWidth, -0.5), 0.5) * 2;
      pointer.targetY = Math.min(Math.max((event.clientY - (rect.top + rect.height / 2)) / window.innerHeight, -0.5), 0.5) * 2;
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      callbacks.current.onFail();
    };

    const visibility = new IntersectionObserver(entries => {
      onScreen = entries.some(entry => entry.isIntersecting);
      if (!onScreen) stop();
      else if (pausedRef.current) drawStill();
      else start();
    });
    visibility.observe(stage);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', drawStill, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      stop();
      refreshRef.current = () => undefined;
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', drawStill);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      for (const item of disposables) item.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="layers-canvas" aria-hidden="true" />;
}
