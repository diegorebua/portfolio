import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_scroll;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.54;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    value += amplitude * noise(p);
    p = rot * p * 1.82 + vec2(1.7, 9.2);
    amplitude *= 0.5;
  }
  return value;
}

float liquidHeight(vec2 p, vec2 m, float t, vec2 scrollShift) {
  vec2 q = vec2(
    fbm(p * 0.52 + scrollShift + vec2(t * 0.42, -t * 0.24)),
    fbm(p * 0.52 + scrollShift + vec2(-t * 0.30 + 3.4, t * 0.36 + 1.2))
  );
  float d = length(p - m);
  float ripple = exp(-d * d * 1.65) * 0.16;
  vec2 warp = p * 0.48 + 0.68 * q + (p - m) * ripple;
  return fbm(warp + vec2(t * 0.22, -t * 0.16)) + ripple * 0.25;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);

  float t = u_time * 0.045;
  vec2 scrollShift = vec2(0.0, -u_scroll * 0.14);

  // Sample broad, slow liquid silver surface normal for metallic reflections
  float eps = 0.045;
  float h = liquidHeight(p, m, t, scrollShift);
  float hx = liquidHeight(p + vec2(eps, 0.0), m, t, scrollShift);
  float hy = liquidHeight(p + vec2(0.0, eps), m, t, scrollShift);
  vec3 normal = normalize(vec3((h - hx) / eps, (h - hy) / eps, 2.8));

  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 keyLight = normalize(vec3(-0.45, 0.55, 0.85));
  vec3 pointerLight = normalize(vec3(m - p, 0.58));

  float keySpec = pow(max(dot(normal, normalize(keyLight + viewDir)), 0.0), 20.0);
  float ptrDist = length(p - m);
  float ptrAtten = exp(-ptrDist * ptrDist * 1.85);
  float ptrSpec = pow(max(dot(normal, normalize(pointerLight + viewDir)), 0.0), 26.0) * ptrAtten;

  float ridge = smoothstep(0.38, 0.86, h);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.1);

  vec3 baseObsidian = vec3(0.036, 0.038, 0.043);
  vec3 darkTitanium = vec3(0.115, 0.126, 0.145);
  vec3 liquidSilver = vec3(0.765, 0.805, 0.860);
  vec3 chromeWhite = vec3(0.965, 0.978, 0.996);

  vec3 color = mix(baseObsidian, darkTitanium, ridge * 0.65);
  color += liquidSilver * (fresnel * 0.30 + keySpec * 0.24);
  color += liquidSilver * ptrAtten * (0.08 + ridge * 0.07);
  color += chromeWhite * (ptrSpec * 0.36 + pow(keySpec, 2.0) * 0.18);

  // Architectural vignette keeping full typographic contrast
  float vignette = 1.0 - smoothstep(0.35, 1.38, length(p * vec2(0.76, 0.96)));
  color *= mix(0.66, 1.0, vignette);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const positionLocation = gl.getAttribLocation(program, 'a_position');
    const timeLocation = gl.getUniformLocation(program, 'u_time');
    const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    const mouseLocation = gl.getUniformLocation(program, 'u_mouse');
    const scrollLocation = gl.getUniformLocation(program, 'u_scroll');

    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0.72, y: 0.76, targetX: 0.72, targetY: 0.76 };
    let scrollRatio = 0;
    let frameId = 0;
    let startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.targetX = event.clientX / Math.max(window.innerWidth, 1);
      pointer.targetY = 1 - event.clientY / Math.max(window.innerHeight, 1);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollRatio = window.scrollY / maxScroll;
    };

    const draw = (now: number) => {
      pointer.x += (pointer.targetX - pointer.x) * 0.025;
      pointer.y += (pointer.targetY - pointer.y) * 0.025;
      const elapsed = (now - startTime) * 0.001;

      gl.uniform1f(timeLocation, elapsed);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(mouseLocation, pointer.x, pointer.y);
      gl.uniform1f(scrollLocation, scrollRatio);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion.matches && !document.hidden) {
        frameId = window.requestAnimationFrame(draw);
      } else {
        frameId = 0;
      }
    };

    const startLoop = () => {
      if (frameId) return;
      startTime = performance.now();
      frameId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      } else if (!reducedMotion.matches) {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      if (reducedMotion.matches) {
        if (frameId) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
        draw(performance.now());
      } else if (!document.hidden) {
        startLoop();
      }
    };

    resize();
    handleScroll();
    draw(performance.now());

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotion.addEventListener('change', handleMotionChange);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotion.removeEventListener('change', handleMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return <canvas ref={canvasRef} className="liquid-backdrop" aria-hidden="true" />;
}
