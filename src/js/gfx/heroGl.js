import { gsap, ScrollTrigger } from '../core/scroll.js';
import { reducedMotion } from '../core/utils.js';

/**
 * WebGL Ink-Dissolve Contour Background for the Monumental Hero (Landing Page)
 * Recreated with exact mathematical fidelity from the PORTFOLIO section shader:
 * - Domain-warped fractional Brownian motion noise (fb)
 * - Contour topographical ink lines (ln)
 * - Mouse-driven radial illuminance glow (gw)
 * - Soft edge vignette and analog film grain noise
 */

const VS = /* glsl */ `
attribute vec2 a;
void main() {
  gl_Position = vec4(a, 0.0, 1.0);
}
`;

const FS = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uR;
uniform vec2 uM;
uniform float uT;

const vec3 BONE = vec3(0.741, 0.725, 0.663);
const vec3 RED  = vec3(0.898, 0.204, 0.204);
const vec3 CH   = vec3(0.102, 0.102, 0.110);

float h(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float n(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h(i), h(i + vec2(1.0, 0.0)), f.x),
    mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fb(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * n(p);
    p = p * 2.03 + 7.1;
    a *= 0.5;
  }
  return s;
}

vec3 artPortfolio(vec2 p, vec2 m) {
  float t = uT;
  vec2 q = p * 2.4 + vec2(0.0, t * 0.04);
  float f = fb(q + fb(q * 1.3 + t * 0.05) * 1.2);
  float ln = smoothstep(0.035, 0.0, 0.5 - abs(fract(f * 8.0) - 0.5));
  float gw = smoothstep(0.65, 0.0, length(p - vec2(0.12, -0.02) - m * 0.35));
  return BONE * ln * (0.25 + 0.45 * gw) + RED * gw * (0.18 + 0.8 * ln);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uR) / uR.y;
  vec3 c = artPortfolio(p, uM);
  c *= 1.0 - 0.28 * dot(p, p);
  c += (h(p * 300.0 + uT) - 0.5) * 0.03;
  gl_FragColor = vec4(c, 1.0);
}
`;

export function initHeroGl(canvas) {
  if (!canvas) return null;

  let gl = null;
  try {
    gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    gl = null;
  }

  if (!gl) return null;

  let U = {};
  let program = null;
  let buf = null;
  let vert = null;
  let frag = null;

  const initPipeline = () => {
    if (!gl || gl.isContextLost()) return false;
    U = {};
    try {
      const compileShader = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          const info = gl.getShaderInfoLog(shader);
          gl.deleteShader(shader);
          throw new Error(info || 'Shader compilation failed');
        }
        return shader;
      };

      vert = compileShader(gl.VERTEX_SHADER, VS);
      frag = compileShader(gl.FRAGMENT_SHADER, FS);
      program = gl.createProgram();
      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Program linking failed');
      }

      gl.useProgram(program);

      // Full-screen triangle buffer
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW
      );

      const aLoc = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(aLoc);
      gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);

      ['R', 'T', 'M'].forEach((key) => {
        U[key] = gl.getUniformLocation(program, 'u' + key);
      });
      return true;
    } catch (e) {
      console.warn('Hero WebGL shader init error:', e);
      return false;
    }
  };

  if (!initPipeline()) return null;

  let tx = 0;
  let ty = 0;
  let mx = 0;
  let my = 0;
  let live = true;
  let lastDraw = 0;
  const heroEl = document.querySelector('.hero');

  const isWithinHeroZone = () => {
    const heroSt = ScrollTrigger?.getById?.('hero');
    const heroLimit = heroSt
      ? heroSt.end + 120
      : (heroEl?.offsetHeight || window.innerHeight) * 2.5;
    return window.scrollY <= heroLimit;
  };

  const drawFrame = (force = false) => {
    if (!gl || gl.isContextLost() || document.hidden || !program) return;
    if (!force && !live) return;
    const now = performance.now();
    if (!force && now - lastDraw < 30) return;
    lastDraw = now;

    mx += (tx - mx) * 0.1;
    my += (ty - my) * 0.1;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, gsap.ticker.time);
    gl.uniform2f(U.M, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const fit = () => {
    const isPhone = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.0) * (isPhone ? 0.55 : window.innerWidth < 1024 ? 0.68 : 0.78);
    const w = Math.max(280, Math.round(window.innerWidth * dpr));
    const h = Math.max(220, Math.round(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      if (gl && !gl.isContextLost()) {
        gl.viewport(0, 0, w, h);
        drawFrame(true);
      }
    }
  };

  fit();
  drawFrame(true);
  window.addEventListener('resize', fit, { passive: true });

  const onMouseMove = (e) => {
    if (!live) return;
    const a = e.clientX / window.innerWidth - 0.5;
    const b = e.clientY / window.innerHeight - 0.5;
    tx = a * (window.innerWidth / window.innerHeight);
    ty = -b;
  };
  window.addEventListener('mousemove', onMouseMove, { passive: true });

  const onContextLost = (e) => {
    e.preventDefault();
    live = false;
  };
  const onContextRestored = () => {
    if (initPipeline()) {
      fit();
      live = isWithinHeroZone();
      drawFrame(true);
    }
  };
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  // Capped GPU-friendly shader cadence (~32fps) + automatic offscreen pause
  const onTick = () => {
    const inZone = isWithinHeroZone();
    if (inZone && !live) {
      live = true;
      drawFrame(true);
      return;
    }
    live = inZone;
    drawFrame(false);
  };

  gsap.ticker.add(onTick);

  const onTickLiveCheck = () => {
    const inZone = isWithinHeroZone();
    const wokeUp = inZone && !live;
    live = inZone;
    if (wokeUp) drawFrame(true);
  };
  window.addEventListener('scroll', onTickLiveCheck, { passive: true });
  const onPortfolioResume = () => {
    fit();
    const inZone = isWithinHeroZone();
    live = inZone;
    if (inZone) drawFrame(true);
  };
  window.addEventListener('portfolio:resume', onPortfolioResume);
  const st = heroEl ? { kill: () => window.removeEventListener('scroll', onTickLiveCheck) } : null;

  return {
    destroy: () => {
      gsap.ticker.remove(onTick);
      window.removeEventListener('resize', fit);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('portfolio:resume', onPortfolioResume);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      if (st) st.kill();
    },
    setLive: (val) => {
      const next = Boolean(val);
      const wokeUp = next && !live;
      live = next;
      if (wokeUp) drawFrame(true);
    },
    redraw: () => {
      live = true;
      drawFrame(true);
    },
  };
}

