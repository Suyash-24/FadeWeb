import React, { useEffect, useRef } from 'react';

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Real-time GLSL liquid obsidian, brushed chrome & Fade crimson specular shader
// Uses finite-difference surface normals for universal WebGL1 GPU compatibility (no extensions needed)
const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;
uniform vec2 uMouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float surfaceHeight(vec2 uv, float t, float scroll, vec2 mouse) {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y) * 1.45;

  // Viscous domain warp
  vec2 q = vec2(
    fbm(p + vec2(t * 0.075, -t * 0.05)),
    fbm(p + vec2(5.2 - t * 0.06, 1.3 + t * 0.04))
  );

  // Mouse cursor wave wake
  vec2 mp = vec2(mouse.x * aspect, mouse.y) * 1.45;
  float dMouse = length(p - mp);
  float ripple = exp(-dMouse * 2.2) * (0.28 + 0.14 * sin(dMouse * 10.0 - t * 2.8));

  float h = fbm(p + 1.85 * q + vec2(t * 0.04, scroll * 1.35));
  h += ripple * 0.42;
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  float aspect = uRes.x / max(uRes.y, 1.0);

  // Surface height & finite-difference normal for studio specular highlights
  float h = surfaceHeight(uv, uTime, uScroll, uMouse);
  vec2 eps = vec2(0.008, 0.008);
  float hx = surfaceHeight(uv + vec2(eps.x, 0.0), uTime, uScroll, uMouse);
  float hy = surfaceHeight(uv + vec2(0.0, eps.y), uTime, uScroll, uMouse);

  vec3 normal = normalize(vec3((h - hx) * 7.5, (h - hy) * 7.5, 1.0));
  vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));

  // Cursor-steered key light + fixed overhead softbox rim
  vec3 lightKey = normalize(vec3((uMouse.x - 0.5) * 1.8, (uMouse.y - 0.5) * 1.8, 0.85));
  vec3 lightRim = normalize(vec3(-0.6, 0.9, 0.45));

  float diff = max(dot(normal, lightKey), 0.0);
  float specKey = pow(max(dot(reflect(-lightKey, normal), viewDir), 0.0), 28.0);
  float specRim = pow(max(dot(reflect(-lightRim, normal), viewDir), 0.0), 16.0);
  float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

  // Dark ferrofluid base + subtle molten crimson veins & brushed platinum edges
  vec3 obsidian = vec3(0.024, 0.024, 0.032);
  vec3 liquidSlate = vec3(0.11, 0.115, 0.145);
  vec3 crimson = vec3(0.639, 0.110, 0.161); // #a31c29 Fade brand crimson
  vec3 roseRim = vec3(0.95, 0.38, 0.48);

  vec3 darkCol = mix(obsidian, liquidSlate, smoothstep(0.32, 0.78, h) * 0.65);

  // Subtle crimson caustic ridge along liquid fold crests & near cursor
  float crest = smoothstep(0.56, 0.82, h) * diff;
  vec2 deltaM = vec2((uv.x - uMouse.x) * aspect, uv.y - uMouse.y);
  float mouseGlow = exp(-length(deltaM) * 2.1);

  darkCol += crimson * (crest * 0.55 + fresnel * 0.35 + mouseGlow * 0.28);
  darkCol += roseRim * specKey * 0.22;
  darkCol += vec3(0.86, 0.89, 0.96) * (specRim * 0.24 + specKey * 0.16);

  // Vignette depth focus keeping typography ultra-legible
  float vig = smoothstep(1.15, 0.28, length((uv - 0.5) * vec2(aspect * 0.68, 1.0)));
  darkCol *= mix(0.58, 1.08, vig);

  // Smooth scroll-driven transition toward luminous frosted platinum (#f6f6f9) with crisp crest shimmer
  float waveField = uScroll + (h - 0.5) * 0.22;
  float exitWave = smoothstep(0.66, 0.98, waveField);
  float crestBand = smoothstep(0.58, 0.75, waveField) * (1.0 - smoothstep(0.75, 0.95, waveField));
  darkCol += vec3(0.78, 0.25, 0.36) * crestBand * 0.45;
  vec3 lightSurface = vec3(0.965, 0.965, 0.976);
  vec3 finalCol = mix(darkCol, lightSurface, exitWave);

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

export default function HeroLiquidShader({ scrollRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uScroll = gl.getUniformLocation(prog, 'uScroll');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let tx = 0.62;
    let ty = 0.48;
    let mx = 0.62;
    let my = 0.48;

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tx = (e.clientX - r.left) / r.width;
      ty = 1.0 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let visible = true;
    let raf = 0;
    const start = performance.now();

    const render = (now) => {
      if (!visible) return;
      raf = requestAnimationFrame(render);
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform1f(uScroll, scrollRef?.current ?? 0);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !raf) raf = requestAnimationFrame(render);
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(canvas);

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, [scrollRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

