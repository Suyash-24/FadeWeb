import React, { useEffect, useRef } from 'react';

const VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real-time GLSL liquid obsidian, slanted crimson prism ridges & keystroke shockwave pulse shader
const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uPulseAge;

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
      p = rot * p * 2.02 + vec2(2.1, 7.4);
      a *= 0.5;
    }
    return v;
  }

  float heightField(vec2 uv, float t, float scroll, vec2 mouse, float pulseAge) {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y) * 1.5;

    // Slanted 18deg obsidian stream shear matching Fade logo angle
    p.x += uv.y * 0.34;

    vec2 q = vec2(
      fbm(p + vec2(t * 0.08, -t * 0.05)),
      fbm(p + vec2(4.2 - t * 0.06, 1.9 + t * 0.04))
    );

    float h = fbm(p + 1.9 * q + vec2(t * 0.04, scroll * 1.6));

    // Cursor gravitational wake
    vec2 mp = vec2(mouse.x * aspect, mouse.y) * 1.5;
    mp.x += mouse.y * 0.34;
    float dM = length(p - mp);
    h += exp(-dM * 2.1) * (0.28 + 0.10 * sin(dM * 9.0 - t * 3.0));

    // Radial crimson keystroke/search shockwave expanding from console center
    vec2 cp = vec2(0.68 * aspect + 0.5 * 0.34, 0.5) * 1.5;
    float dC = length(p - cp);
    float ringPos = pulseAge * 2.6;
    float shock = exp(-abs(dC - ringPos) * 5.2) * exp(-pulseAge * 1.65);
    h += shock * 0.42;

    return h;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);

    float h = heightField(uv, uTime, uScroll, uMouse, uPulseAge);
    vec2 eps = vec2(0.008, 0.008);
    float hx = heightField(uv + vec2(eps.x, 0.0), uTime, uScroll, uMouse, uPulseAge);
    float hy = heightField(uv + vec2(0.0, eps.y), uTime, uScroll, uMouse, uPulseAge);

    vec3 normal = normalize(vec3((h - hx) * 7.8, (h - hy) * 7.8, 1.0));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    vec3 lightKey = normalize(vec3((uMouse.x - 0.5) * 1.9, (uMouse.y - 0.5) * 1.9, 0.85));
    vec3 lightRim = normalize(vec3(-0.65, 0.85, 0.45));

    float diff = max(dot(normal, lightKey), 0.0);
    float specKey = pow(max(dot(reflect(-lightKey, normal), viewDir), 0.0), 22.0);
    float specRim = pow(max(dot(reflect(-lightRim, normal), viewDir), 0.0), 14.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.8);

    vec3 obsidian = vec3(0.025, 0.024, 0.032);
    vec3 slate = vec3(0.095, 0.095, 0.125);
    vec3 crimson = vec3(0.68, 0.10, 0.16);
    vec3 rose = vec3(0.96, 0.36, 0.48);

    vec3 col = mix(obsidian, slate, smoothstep(0.30, 0.78, h) * 0.62);

    float crest = smoothstep(0.54, 0.84, h) * diff;
    vec2 dM = vec2((uv.x - uMouse.x) * aspect, uv.y - uMouse.y);
    float cursorHalo = exp(-length(dM) * 2.2);

    // Search pulse luminescence
    vec2 dPulse = vec2((uv.x - 0.66) * aspect, uv.y - 0.50);
    float pulseDist = length(dPulse);
    float pulseWave = exp(-abs(pulseDist - uPulseAge * 1.65) * 6.5) * exp(-uPulseAge * 1.8);

    col += crimson * (crest * 0.68 + fresnel * 0.36 + cursorHalo * 0.25);
    col += rose * (specKey * 0.28 + pulseWave * 0.42);
    col += vec3(0.85, 0.88, 0.94) * (specRim * 0.22 + specKey * 0.12);

    float vig = smoothstep(1.22, 0.24, length((uv - 0.5) * vec2(aspect * 0.68, 1.0)));
    col *= mix(0.55, 1.08, vig);

    // Subtle crimson aura deepening cleanly as hero recedes under rising porcelain folio
    float recede = clamp(uScroll, 0.0, 1.0);
    col = mix(col, col * 0.72 + vec3(0.14, 0.015, 0.03), recede * 0.55);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function HeroCommandsShader({ scrollRef, pulseRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uScroll = gl.getUniformLocation(prog, 'uScroll');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uPulseAge = gl.getUniformLocation(prog, 'uPulseAge');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.3);
      canvas.width = Math.max(1, Math.round((canvas.clientWidth || window.innerWidth) * dpr));
      canvas.height = Math.max(1, Math.round((canvas.clientHeight || window.innerHeight) * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let tx = 0.65;
    let ty = 0.5;
    let mx = 0.65;
    let my = 0.5;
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

      const pulseStamp = pulseRef?.current ?? -99999;
      const pulseAge = Math.min(6.0, Math.max(0.0, (now - pulseStamp) * 0.001));

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform1f(uScroll, scrollRef?.current ?? 0);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uPulseAge, pulseAge);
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
  }, [scrollRef, pulseRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
