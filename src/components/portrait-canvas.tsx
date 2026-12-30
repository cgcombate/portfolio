"use client";

import { useEffect, useRef, useState } from "react";

interface ParticleData {
  positions: Float32Array;
  shades: Float32Array;
  weights: Float32Array;
  randoms: Float32Array;
  edges: Float32Array;
  count: number;
}

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute float aShade;
  attribute float aWeight;
  attribute vec2 aRandom;
  attribute float aEdge;
  uniform vec2 uRotation;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uPointSize;
  uniform float uAspect;
  uniform mediump vec3 uBg;
  varying float vShade;
  varying float vEdge;

  const float SCATTER_RADIUS = 0.20;
  const float SCATTER_AMOUNT = 0.11;

  void main() {
    float rxAngle = uRotation.x * aWeight;
    float ryAngle = uRotation.y * aWeight;

    float cy = cos(ryAngle);
    float sy = sin(ryAngle);
    float cx = cos(rxAngle);
    float sx = sin(rxAngle);

    // Rotate head around neck pivot (y = 0.05) while body (aWeight ~ 0) stays anchored
    vec3 pivot = vec3(0.0, 0.05, 0.0);
    vec3 p = aPosition - pivot;
    vec3 ry = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
    vec3 rx = vec3(ry.x, ry.y * cx - ry.z * sx, ry.y * sx + ry.z * cx) + pivot;

    float perspective = 1.0 / (2.15 - rx.z * 0.55);
    vec2 projected = vec2(rx.x * perspective / uAspect, rx.y * perspective);

    // Displace only dots near the pointer, in aspect-corrected NDC.
    vec2 screenPos = vec2(projected.x * uAspect, projected.y);
    vec2 pointer = vec2(uPointer.x * uAspect, uPointer.y);
    float falloff = 1.0 - smoothstep(0.0, SCATTER_RADIUS, distance(screenPos, pointer));
    screenPos += aRandom * (SCATTER_AMOUNT * falloff * uPointerActive);

    gl_Position = vec4(screenPos.x / uAspect, screenPos.y, rx.z * 0.22, 1.0);
    // Charcoal: brighter photo areas are larger. Paper: darker areas are slightly larger.
    float light = step(0.5, dot(uBg, vec3(0.3333)));
    float sizeFactor = mix(0.45 + aShade * 0.75, 1.15 - aShade * 0.35, light);
    gl_PointSize = uPointSize * perspective * sizeFactor;
    vShade = aShade;
    vEdge = aEdge;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec3 uColor;
  uniform mediump vec3 uBg;
  varying float vShade;
  varying float vEdge;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    if (dot(c, c) > 0.25) discard;
    float luma = clamp(vShade, 0.0, 1.0);
    float light = step(0.5, dot(uBg, vec3(0.3333)));
    // Charcoal: brighter dots. Paper: dark ink, stronger on dark photo areas and at least 35% on bright ones.
    float dark = 0.22 + pow(luma, 0.78) * 0.78;
    float ink = mix(0.35, 1.0, pow(1.0 - luma, 0.85));
    vec3 col = mix(uBg, uColor, mix(dark, ink, light));
    float fade = clamp(vEdge, 0.0, 1.0);
    col = mix(col, uBg, fade);
    gl_FragColor = vec4(col, 0.95 * (1.0 - fade));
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function approach(
  current: number,
  target: number,
  factor: number,
  epsilon: number,
): [number, boolean] {
  const diff = target - current;
  if (Math.abs(diff) <= epsilon) return [target, false];
  const next = current + diff * factor;
  if (Math.abs(target - next) <= epsilon) return [target, false];
  return [next, true];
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
  const targetW = 128;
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
    return {
      positions: new Float32Array(0),
      shades: new Float32Array(0),
      weights: new Float32Array(0),
      randoms: new Float32Array(0),
      edges: new Float32Array(0),
      count: 0,
    };
  }

  photoCtx.drawImage(photo, 0, 0, targetW, targetH);
  depthCtx.drawImage(depth, 0, 0, targetW, targetH);

  const photoData = photoCtx.getImageData(0, 0, targetW, targetH).data;
  const depthData = depthCtx.getImageData(0, 0, targetW, targetH).data;

  const posList: number[] = [];
  const shadeList: number[] = [];
  const weightList: number[] = [];
  const randomList: number[] = [];
  const edgeList: number[] = [];
  const scale = 1.45;

  for (let y = 0; y < targetH; y++) {
    const vNorm = y / Math.max(1, targetH - 1);
    // Keep lower body/torso anchored (0), smoothly transition across neck to head (1)
    const headWeight = smoothstep(0.58, 0.36, vNorm);
    const edgeFade = smoothstep(0.78, 1.0, vNorm);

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
      const ny = (1 - vNorm * 2) * scale * aspect;
      const nz = (d - 0.5) * 1.15;

      posList.push(nx, ny, nz);
      shadeList.push(luma);
      weightList.push(headWeight);
      randomList.push(Math.random() * 2 - 1, Math.random() * 2 - 1);
      edgeList.push(edgeFade);
    }
  }

  return {
    positions: new Float32Array(posList),
    shades: new Float32Array(shadeList),
    weights: new Float32Array(weightList),
    randoms: new Float32Array(randomList),
    edges: new Float32Array(edgeList),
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
  const [status, setStatus] = useState<
    "loading" | "ready" | "fallback" | "missing"
  >("loading");

  useEffect(() => {
    let disposed = false;
    let rafId = 0;
    let cleanupListeners: (() => void) | undefined;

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

      const data = samplePortrait(photo, depth);
      if (data.count === 0) {
        setStatus("fallback");
        return;
      }

      let program: WebGLProgram | null = null;
      let uRotation: WebGLUniformLocation | null = null;
      let uPointer: WebGLUniformLocation | null = null;
      let uPointerActive: WebGLUniformLocation | null = null;
      let uPointSize: WebGLUniformLocation | null = null;
      let uAspect: WebGLUniformLocation | null = null;
      let uColor: WebGLUniformLocation | null = null;
      let uBg: WebGLUniformLocation | null = null;

      function setupAttribute(
        activeProgram: WebGLProgram,
        name: string,
        size: number,
        values: Float32Array,
      ): boolean {
        if (!gl) return false;
        const buffer = gl.createBuffer();
        if (!buffer) return false;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
        const location = gl.getAttribLocation(activeProgram, name);
        if (location < 0) return false;
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        return true;
      }

      function setupPipeline(): boolean {
        if (!gl) return false;
        const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
        if (!vs || !fs) return false;

        const nextProgram = gl.createProgram();
        if (!nextProgram) return false;
        gl.attachShader(nextProgram, vs);
        gl.attachShader(nextProgram, fs);
        gl.linkProgram(nextProgram);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(nextProgram, gl.LINK_STATUS)) {
          gl.deleteProgram(nextProgram);
          return false;
        }

        program = nextProgram;
        gl.useProgram(program);

        const attributesOk =
          setupAttribute(program, "aPosition", 3, data.positions) &&
          setupAttribute(program, "aShade", 1, data.shades) &&
          setupAttribute(program, "aWeight", 1, data.weights) &&
          setupAttribute(program, "aRandom", 2, data.randoms) &&
          setupAttribute(program, "aEdge", 1, data.edges);
        if (!attributesOk) return false;

        uRotation = gl.getUniformLocation(program, "uRotation");
        uPointer = gl.getUniformLocation(program, "uPointer");
        uPointerActive = gl.getUniformLocation(program, "uPointerActive");
        uPointSize = gl.getUniformLocation(program, "uPointSize");
        uAspect = gl.getUniformLocation(program, "uAspect");
        uColor = gl.getUniformLocation(program, "uColor");
        uBg = gl.getUniformLocation(program, "uBg");

        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        return true;
      }

      if (!setupPipeline()) {
        setStatus("fallback");
        return;
      }

      const motionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      let reducedMotion = motionQuery.matches;

      const SMOOTH_TAU = 0.12; // ~98.5% settled in 0.5s
      const EPSILON = 0.0005;
      const SLIGHT_TURN_Y = 0.06;
      const SLIGHT_TURN_X = 0.04;

      const pointerTarget = { x: 0, y: 0, active: 0 };
      const pointerCurrent = { x: 0, y: 0, active: 0 };
      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let animating = false;
      let lastFrameTime = 0;
      let contextLost = false;
      let lostFallbackTimer = 0;

      function syncThemeColors() {
        if (!gl || contextLost) return;
        const styles = getComputedStyle(document.documentElement);
        const fg = parseHexColor(styles.getPropertyValue("--fg") || "#e4e5e9");
        const bg = parseHexColor(styles.getPropertyValue("--bg") || "#0d0e10");
        gl.useProgram(program);
        gl.uniform3f(uColor, fg[0], fg[1], fg[2]);
        gl.uniform3f(uBg, bg[0], bg[1], bg[2]);
      }

      function resize() {
        if (!canvas || !gl || contextLost) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(uAspect, canvas.width / Math.max(1, canvas.height));
        gl.uniform1f(
          uPointSize,
          Math.max(2.0, Math.min(4.0, (rect.width / 128) * dpr * 0.72)),
        );
      }

      function draw() {
        if (!gl || contextLost) return;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(uRotation, currentRx, currentRy);
        gl.uniform2f(uPointer, pointerCurrent.x, pointerCurrent.y);
        gl.uniform1f(uPointerActive, pointerCurrent.active);
        gl.drawArrays(gl.POINTS, 0, data.count);
      }

      function hasPendingMotion(): boolean {
        return (
          Math.abs(targetRx - currentRx) > EPSILON ||
          Math.abs(targetRy - currentRy) > EPSILON ||
          Math.abs(pointerTarget.x - pointerCurrent.x) > EPSILON ||
          Math.abs(pointerTarget.y - pointerCurrent.y) > EPSILON ||
          Math.abs(pointerTarget.active - pointerCurrent.active) > EPSILON
        );
      }

      function step(now: number) {
        animating = false;
        if (disposed || document.hidden || contextLost) return;
        const dt =
          lastFrameTime === 0
            ? 1 / 60
            : Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;
        const factor = 1 - Math.exp(-dt / SMOOTH_TAU);

        let moving = false;
        let result: [number, boolean];

        result = approach(currentRx, targetRx, factor, EPSILON);
        currentRx = result[0];
        moving = moving || result[1];

        result = approach(currentRy, targetRy, factor, EPSILON);
        currentRy = result[0];
        moving = moving || result[1];

        result = approach(pointerCurrent.x, pointerTarget.x, factor, EPSILON);
        pointerCurrent.x = result[0];
        moving = moving || result[1];

        result = approach(pointerCurrent.y, pointerTarget.y, factor, EPSILON);
        pointerCurrent.y = result[0];
        moving = moving || result[1];

        result = approach(pointerCurrent.active, pointerTarget.active, factor, EPSILON);
        pointerCurrent.active = result[0];
        moving = moving || result[1];

        draw();

        if (moving) {
          animating = true;
          rafId = window.requestAnimationFrame(step);
        } else {
          lastFrameTime = 0;
        }
      }

      function scheduleTick() {
        if (
          disposed ||
          document.hidden ||
          contextLost ||
          reducedMotion ||
          animating
        ) {
          return;
        }
        animating = true;
        lastFrameTime = 0;
        rafId = window.requestAnimationFrame(step);
      }

      function onPointerMove(event: PointerEvent) {
        if (reducedMotion || disposed || contextLost || !canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = 1 - ((event.clientY - rect.top) / rect.height) * 2;
        pointerTarget.x = nx;
        pointerTarget.y = ny;
        pointerTarget.active = 1;
        targetRy = Math.max(-1, Math.min(1, nx)) * SLIGHT_TURN_Y;
        targetRx = Math.max(-1, Math.min(1, ny)) * SLIGHT_TURN_X;
        scheduleTick();
      }

      function onPointerLeave() {
        if (reducedMotion) return;
        pointerTarget.active = 0;
        targetRx = 0;
        targetRy = 0;
        scheduleTick();
      }

      function onMotionChange(event: MediaQueryListEvent) {
        reducedMotion = event.matches;
        if (!reducedMotion) return;
        window.cancelAnimationFrame(rafId);
        animating = false;
        lastFrameTime = 0;
        pointerTarget.x = 0;
        pointerTarget.y = 0;
        pointerTarget.active = 0;
        pointerCurrent.x = 0;
        pointerCurrent.y = 0;
        pointerCurrent.active = 0;
        targetRx = 0;
        targetRy = 0;
        currentRx = 0;
        currentRy = 0;
        draw();
      }

      function onVisibilityChange() {
        if (document.hidden) {
          animating = false;
          lastFrameTime = 0;
          window.cancelAnimationFrame(rafId);
          return;
        }
        if (disposed || contextLost) return;
        if (!reducedMotion && hasPendingMotion()) {
          scheduleTick();
        } else {
          draw();
        }
      }

      function onThemeChange() {
        syncThemeColors();
        draw();
      }

      function onResize() {
        resize();
        draw();
      }

      function onContextLost(event: Event) {
        event.preventDefault();
        contextLost = true;
        animating = false;
        lastFrameTime = 0;
        window.cancelAnimationFrame(rafId);
        lostFallbackTimer = window.setTimeout(() => {
          if (!disposed && contextLost) setStatus("fallback");
        }, 1500);
      }

      function onContextRestored() {
        window.clearTimeout(lostFallbackTimer);
        contextLost = false;
        if (setupPipeline()) {
          syncThemeColors();
          resize();
          setStatus("ready");
          draw();
          if (!reducedMotion && hasPendingMotion()) scheduleTick();
        } else {
          setStatus("fallback");
        }
      }

      function onContextCreationError() {
        setStatus("fallback");
      }

      const themeObserver = new MutationObserver(() => {
        syncThemeColors();
        draw();
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });

      syncThemeColors();
      resize();
      setStatus("ready");
      draw();

      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);
      canvas.addEventListener("webglcontextcreationerror", onContextCreationError);
      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("blur", onPointerLeave);
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("portfolio-theme-change", onThemeChange);
      document.addEventListener("visibilitychange", onVisibilityChange);
      motionQuery.addEventListener("change", onMotionChange);

      return () => {
        window.clearTimeout(lostFallbackTimer);
        themeObserver.disconnect();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        canvas.removeEventListener("webglcontextcreationerror", onContextCreationError);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", onPointerLeave);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("portfolio-theme-change", onThemeChange);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        motionQuery.removeEventListener("change", onMotionChange);
        window.cancelAnimationFrame(rafId);
      };
    }

    init().then((fn) => {
      cleanupListeners = fn;
      if (disposed) cleanupListeners?.();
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

  return (
    <figure className="relative flex h-full w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Dot-particle 3D portrait of Cedric Gian C. Combate"
        className={`h-full w-full ${status === "fallback" ? "invisible" : ""}`}
      />
      {status === "fallback" ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src="/portrait/portrait.png"
          alt="Portrait of Cedric Gian C. Combate"
          className="absolute inset-0 m-auto max-h-full max-w-full object-contain p-6"
        />
      ) : null}
    </figure>
  );
}
