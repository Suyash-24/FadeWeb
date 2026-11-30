import React, { useEffect, useRef } from 'react';

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Domain-warped FBM liquid ink blot spreading radially from center on scroll
const FRAG = `
precision highp float;

uniform vec2 uRes;
uniform float uProgress;
uniform float uTime;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    v += valueNoise(p) * amp;
    p = p * 2.02 + 11.3;
    amp *= 0.5;
  }
  return v / 0.969;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
  vec2 origin = vec2(0.5, 0.48);

  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 delta = uv - origin;
  delta.x *= aspect;
  float dist = length(delta);

  vec2 corner = vec2(0.5 * aspect, 0.52);
  float maxDist = length(corner);
  float d = dist / max(maxDist, 0.001);

  vec2 wq = uv * 2.2;
  vec2 warp = vec2(fbm(wq + uTime * 0.22), fbm(wq + 31.7 - uTime * 0.18)) - 0.5;
  vec2 suv = uv + warp * 0.36;

  float nz = fbm(suv * 3.1 + uTime * 0.12);
  nz = nz * 0.6 + fbm(suv * 7.1 - uTime * 0.08) * 0.4;
  float ridged = 1.0 - abs(nz * 2.0 - 1.0);
  float lobe = fbm(suv * 1.1 + 7.0 + uTime * 0.05);
  float fieldNoise = (nz - 0.5) * 1.35 + (ridged - 0.5) * 0.65 + (lobe - 0.5) * 1.8;

  float reach = uProgress * 1.36 - 0.04;
  float settle = 1.0 - smoothstep(0.45, 0.98, uProgress);
  float edge = clamp(d * 1.85, 0.0, 1.0);
  float coverage = (reach - d) + fieldNoise * 0.32 * max(reach, 0.0) * settle * edge;

  float alpha = smoothstep(-0.015, 0.015, coverage);

  vec3 bright = vec3(0.965, 0.957, 0.988); // #f6f4fc crisp frosted SaaS surface
  vec3 base = vec3(0.918, 0.894, 0.976);   // #eae4f9 pale violet mist
  vec3 deep = vec3(0.753, 0.588, 0.961);   // #c096f5 electric orchid rim
  float mottle = fbm(uv * 6.5 + 3.0) * 0.07;

  vec3 col = mix(bright, base, smoothstep(0.0, 0.55, d));
  col = mix(col, deep, smoothstep(0.45, 1.05, d));
  col -= mottle * (1.0 - smoothstep(0.55, 0.98, uProgress));

  gl_FragColor = vec4(col, alpha);
}
`;

export default function WarpInkShader({ progressRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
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
    const uProgress = gl.getUniformLocation(prog, 'uProgress');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    let visible = true;
    let raf = 0;
    const start = performance.now();

    const render = (now) => {
      if (!visible) return;
      raf = requestAnimationFrame(render);
      const t = (now - start) / 1000;
      const p = progressRef?.current ?? 0;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uProgress, p);
      gl.uniform1f(uTime, t);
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
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

