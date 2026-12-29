"use client";

import { useEffect, useRef, useState } from "react";

interface ParticleData {
  positions: Float32Array;
  shades: Float32Array;
  count: number;
}

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aShade;
  uniform vec2 uRotation;
  uniform float uPointSize;
  uniform float uAspect;
  varying float vShade;

  void main() {
    float cy = cos(uRotation.y);
    float sy = sin(uRotation.y);
    float cx = cos(uRotation.x);
    float sx = sin(uRotation.x);

    vec3 p = aPosition;
    // Rotate around Y then X
    vec3 ry = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
    vec3 rx = vec3(ry.x, ry.y * cx - ry.z * sx, ry.y * sx + ry.z * cx);

    float perspective = 1.0 / (2.2 - rx.z * 0.45);
    gl_Position = vec4(rx.x * perspective / uAspect, rx.y * perspective, rx.z * 0.2, 1.0);
    gl_PointSize = uPointSize * perspective * (0.55 + aShade * 0.65);
    vShade = aShade;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec3 uColor;
  uniform vec3 uBg;
  varying float vShade;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    if (dot(c, c) > 0.25) discard;
    vec3 col = mix(uBg, uColor, 0.2 + vShade * 0.8);
    gl_FragColor = vec4(col, 0.92);
  }
`;

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0]! + clean[0]!, 16) / 255;
    const g = parseInt(clean[1]! + clean[1]!, 16) / 255;
    const b = parseInt(clean[2]! + clean[2]!, 16) / 255;
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return [r, g, b];
  }
  return [0.9, 0.9, 0.9];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function samplePortrait(
  photo: HTMLImageElement,
  depth: HTMLImageElement,
): ParticleData {
  const targetW = 112;
  const aspect = photo.naturalHeight / Math.max(1, photo.naturalWidth);
  const targetH = Math.max(1, Math.round(targetW * aspect));

  const photoCanvas = document.createElement("canvas");
  photoCanvas.width = targetW;
  photoCanvas.height = targetH;
  const photoCtx = photoCanvas.getContext("2d");

  const depthCanvas = document.createElement("canvas");
  depthCanvas.width = targetW;
  depthCanvas.height = targetH;
  const depthCtx = depthCanvas.getContext("2d");

  if (!photoCtx || !depthCtx) {
    return { positions: new Float32Array(0), shades: new Float32Array(0), count: 0 };
  }

  photoCtx.drawImage(photo, 0, 0, targetW, targetH);
  depthCtx.drawImage(depth, 0, 0, targetW, targetH);

  const photoData = photoCtx.getImageData(0, 0, targetW, targetH).data;
  const depthData = depthCtx.getImageData(0, 0, targetW, targetH).data;

  const posList: number[] = [];
  const shadeList: number[] = [];
  const scale = 1.45;

  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < targetW; x++) {
      const i = (y * targetW + x) * 4;
      const alpha = photoData[i + 3] ?? 0;
      if (alpha < 32) continue;

      const r = photoData[i] ?? 0;
      const g = photoData[i + 1] ?? 0;
      const b = photoData[i + 2] ?? 0;
      const luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

      const d = (depthData[i] ?? 128) / 255;
      const nx = ((x / (targetW - 1)) * 2 - 1) * scale;
      const ny = (1 - (y / (targetH - 1)) * 2) * scale * aspect;
      const nz = (d - 0.5) * 0.75;

      posList.push(nx, ny, nz);
      shadeList.push(luma);
    }
  }

  return {
    positions: new Float32Array(posList),
    shades: new Float32Array(shadeList),
    count: shadeList.length,
  };
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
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

/** Raw WebGL dot-particle 3D portrait using portrait.png and depth.png. */
export function PortraitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback" | "missing">("loading");

  useEffect(() => {
    let disposed = false;
    let rafId = 0;

    async function init() {
      let photo: HTMLImageElement;
      let depth: HTMLImageElement;
      try {
        [photo, depth] = await Promise.all([
          loadImage("/portrait/portrait.png"),
          loadImage("/portrait/depth.png"),
        ]);
      } catch {
        if (!disposed) setStatus("missing");
        return;
      }

      if (disposed) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
      if (!gl) {
        setStatus("fallback");
        return;
      }

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (!vs || !fs) {
        setStatus("fallback");
        return;
      }

      const program = gl.createProgram();
      if (!program) {
        setStatus("fallback");
        return;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        setStatus("fallback");
        return;
      }

      const data = samplePortrait(photo, depth);
      if (data.count === 0) {
        setStatus("fallback");
        return;
      }

      gl.useProgram(program);

      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.positions, gl.STATIC_DRAW);
      const aPosition = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

      const shadeBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, shadeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, data.shades, gl.STATIC_DRAW);
      const aShade = gl.getAttribLocation(program, "aShade");
      gl.enableVertexAttribArray(aShade);
      gl.vertexAttribPointer(aShade, 1, gl.FLOAT, false, 0, 0);

      const uRotation = gl.getUniformLocation(program, "uRotation");
      const uPointSize = gl.getUniformLocation(program, "uPointSize");
      const uAspect = gl.getUniformLocation(program, "uAspect");
      const uColor = gl.getUniformLocation(program, "uColor");
      const uBg = gl.getUniformLocation(program, "uBg");

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let animating = false;

      function syncThemeColors() {
        const styles = getComputedStyle(document.documentElement);
        const fg = parseHexColor(styles.getPropertyValue("--fg") || "#e4e5e9");
        const bg = parseHexColor(styles.getPropertyValue("--bg") || "#0d0e10");
        gl!.uniform3f(uColor, fg[0], fg[1], fg[2]);
        gl!.uniform3f(uBg, bg[0], bg[1], bg[2]);
      }

      function resize() {
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl!.viewport(0, 0, canvas.width, canvas.height);
        gl!.uniform1f(uAspect, canvas.width / Math.max(1, canvas.height));
        gl!.uniform1f(uPointSize, Math.max(2.2, Math.min(4.2, (rect.width / 112) * dpr * 0.72)));
      }

      function draw() {
        if (!gl) return;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(uRotation, currentRx, currentRy);
        gl.drawArrays(gl.POINTS, 0, data.count);
      }

      function tick() {
        animating = false;
        if (disposed || document.hidden) return;
        const dx = targetRx - currentRx;
        const dy = targetRy - currentRy;
        if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) {
          currentRx = targetRx;
          currentRy = targetRy;
          draw();
          return;
        }
        currentRx += dx * 0.1;
        currentRy += dy * 0.1;
        draw();
        if (!reducedMotion) {
          animating = true;
          rafId = window.requestAnimationFrame(tick);
        }
      }

      function scheduleTick() {
        if (reducedMotion || animating || disposed || document.hidden) return;
        animating = true;
        rafId = window.requestAnimationFrame(tick);
      }

      function onPointerMove(event: PointerEvent) {
        if (reducedMotion || !canvas) return;
        const rect = canvas.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
        targetRy = Math.max(-1, Math.min(1, nx)) * 0.22;
        targetRx = Math.max(-1, Math.min(1, ny)) * 0.14;
        scheduleTick();
      }

      function onPointerLeave() {
        targetRx = 0;
        targetRy = 0;
        scheduleTick();
      }

      function onVisibilityChange() {
        if (document.hidden) {
          animating = false;
          window.cancelAnimationFrame(rafId);
        } else if (!reducedMotion && !disposed) {
          scheduleTick();
        }
      }

      function onThemeChange() {
        syncThemeColors();
        draw();
      }

      syncThemeColors();
      resize();
      setStatus("ready");
      draw();

      window.addEventListener("resize", () => {
        resize();
        draw();
      });
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("portfolio-theme-change", onThemeChange);
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("portfolio-theme-change", onThemeChange);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    }

    let cleanupListeners: (() => void) | undefined;
    init().then((fn) => {
      cleanupListeners = fn;
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      cleanupListeners?.();
    };
  }, []);

  if (status === "missing") {
    return null;
  }

  if (status === "fallback") {
    return (
      <figure className="flex h-full w-full items-center justify-center p-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/portrait/portrait.png"
          alt="Portrait of Cedric Gian C. Combate"
          className="max-h-full max-w-full object-contain"
        />
      </figure>
    );
  }

  return (
    <figure className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Dot-particle 3D portrait of Cedric Gian C. Combate"
        className="h-full w-full"
      />
    </figure>
  );
}
