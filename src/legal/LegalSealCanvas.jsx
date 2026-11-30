import React, { useEffect, useRef } from 'react';

const VERT = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

// Real-time GLSL optical silk/obsidian refraction waves switching polarity smoothly
// between Terms (crimson-obsidian seal) and Privacy (indigo-obsidian vault)
const FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMode;   // 0.0 -> Terms, 1.0 -> Privacy
  uniform float uPlain;  // 0.0 -> Formal, 1.0 -> Plain English highlight shimmer

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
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
    mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = vec2(uv.x * aspect, uv.y) * 1.45;
    vec2 mp = vec2(uMouse.x * aspect, uMouse.y) * 1.45;

    float dMouse = length(p - mp);
    float bend = exp(-dMouse * 1.9) * 0.35;

    float waveA = fbm(p * 1.15 + vec2(uTime * 0.04, -uTime * 0.03) + bend);
    float waveB = fbm(p * 2.1 + vec2(-waveA * 1.4, uTime * 0.05));
    float contour = sin((waveB * 11.0) + p.y * 2.0) * 0.5 + 0.5;
    float hairline = smoothstep(0.92, 0.995, contour);

    vec3 base = vec3(0.024, 0.024, 0.034);
    vec3 termsCol = vec3(0.84, 0.14, 0.28);
    vec3 privacyCol = vec3(0.36, 0.38, 0.92);
    vec3 tint = mix(termsCol, privacyCol, uMode);

    vec3 col = mix(base, tint * 0.18, waveB * 0.55);
    col += tint * hairline * (0.28 + uPlain * 0.22);
    col += tint * exp(-dMouse * 2.3) * 0.24;

    float vig = smoothstep(1.35, 0.18, length((uv - 0.5) * vec2(aspect * 0.65, 1.0)));
    col *= mix(0.45, 1.05, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function LegalSealCanvas({ docId = 'terms', plainMode = false }) {
  const canvasRef = useRef(null);
  const targetModeRef = useRef(docId === 'privacy' ? 1 : 0);
  const targetPlainRef = useRef(plainMode ? 1 : 0);
  targetModeRef.current = docId === 'privacy' ? 1 : 0;
  targetPlainRef.current = plainMode ? 1 : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uMode = gl.getUniformLocation(prog, 'uMode');
    const uPlain = gl.getUniformLocation(prog, 'uPlain');

    const mouse = { x: 0.55, y: 0.5, tx: 0.55, ty: 0.5 };
    let curMode = targetModeRef.current;
    let curPlain = targetPlainRef.current;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.floor(parent.clientWidth * dpr));
      const h = Math.max(1, Math.floor(parent.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const onMove = (e) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const start = performance.now();

    const frame = (now) => {
      const t = reduced ? 1.5 : (now - start) * 0.001;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      curMode += (targetModeRef.current - curMode) * 0.07;
      curPlain += (targetPlainRef.current - curPlain) * 0.09;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uMode, curMode);
      gl.uniform1f(uPlain, curPlain);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reduced) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

