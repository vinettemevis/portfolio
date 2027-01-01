import { useEffect, useRef } from "react";
import { DOTS, JOBS } from "@/data";
import type { Ball, Layout } from "@/layout";
import { opposite, type Theme } from "@/views";

const N = DOTS.length;

const VERTEX = `
attribute vec3 dot;   // x, y, size in CSS px
attribute vec4 tint;
uniform vec2 screen;
uniform float dpr;
varying vec4 color;
void main() {
  color = tint;
  gl_Position = vec4(dot.xy / screen * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = max(1.0, dot.z * dpr);
}`;
const FRAGMENT = `
precision mediump float;
varying vec4 color;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = color.a * (1.0 - smoothstep(0.38, 0.5, d));
  gl_FragColor = vec4(color.rgb * a, a);
}`;

const LAVA = [[0.56, 0.17, 0.03], [0.87, 0.3, 0.09], [0.93, 0.64, 0.22]];

/**
 * All the dots, on one full-screen canvas. Give it a new `layout` and every dot
 * springs from wherever it is to its new place. They scatter from the pointer,
 * and pointing at one says which month it stands for.
 */
export function DotField({ layout, hint, colors, still }: { layout: Layout; hint: string | null; colors: Theme; still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef(layout);
  const wakeRef = useRef(() => {});
  layoutRef.current = layout;
  const hintRef = useRef(hint);
  hintRef.current = hint;
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  useEffect(() => {
    wakeRef.current();
    if (tipRef.current) tipRef.current.style.opacity = "0"; // what it named has moved
  }, [layout, hint]);
  useEffect(() => void document.documentElement.style.removeProperty("--under"), [colors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false });
    // Without WebGL the labels and text still work as a site.
    if (!canvas || !gl) return;

    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("DotField:", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // now: x, y, size, r, g, b, a. Same order as layout.spots.
    const now = new Float32Array(N * 7);
    const speed = new Float32Array(N * 2);
    const seed = Float32Array.from({ length: N * 3 }, Math.random);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, now, gl.DYNAMIC_DRAW);
    for (const [name, size, offset] of [["dot", 3, 0], ["tint", 4, 12]] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, offset);
    }

    // Everything starts as a single dot in the middle.
    for (let i = 0; i < N; i++) now.set([innerWidth / 2, innerHeight / 2, 2, 0.87, 0.3, 0.09, 1], i * 7);

    const field = (balls: Ball[], x: number, y: number) => {
      let f = 0;
      for (const b of balls) f += (b.r * b.r) / ((x - b.cx) ** 2 + (y - b.cy) ** 2 + 1);
      return f;
    };

    /** Lava: walk out from a ball until the shared surface ends, sit along that line. */
    const churn = (time: number, from: number, step: number) => {
      const { balls, flow, spots } = layoutRef.current;
      if (flow) for (let i = from; i < N; i += step) flow(i, time, lean.x, lean.y, hintRef.current);
      if (!balls.length) return;
      for (const b of balls) {
        b.cx = b.x + Math.sin(time * b.paceX + b.phase) * b.swayX;
        b.cy = b.y - Math.cos(time * b.paceY + b.phase) * b.swayY;
      }
      for (let i = from; i < N; i += step) {
        const b = balls[i % balls.length];
        const a = seed[i * 3] * 6.28318;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        let reach = b.r;
        let before = field(balls, b.cx + dx * reach, b.cy + dy * reach);
        for (let k = 1; k <= 12; k++) {
          const d = b.r * (1 + k * 0.12);
          const f = field(balls, b.cx + dx * d, b.cy + dy * d);
          if (f < 1) {
            reach += (d - reach) * Math.min(1, Math.max(0, (before - 1) / (before - f)));
            break;
          }
          reach = d;
          before = f;
        }
        const r = reach * (Math.sqrt(seed[i * 3 + 1]) + seed[i * 3 + 2] ** 3 * 0.12);
        const x = b.cx + dx * r;
        const y = b.cy + dy * r;
        const heat = Math.min(1, Math.max(0, (field(balls, x, y) - 1.2) / 3.5 + (seed[i * 3 + 2] - 0.5) * 0.25));
        const [lo, hi, t] = heat < 0.3 ? [LAVA[0], LAVA[1], heat / 0.3] : [LAVA[1], LAVA[2], (heat - 0.3) / 0.7];
        spots[i * 7] = x;
        spots[i * 7 + 1] = y;
        for (let k = 0; k < 3; k++) spots[i * 7 + 3 + k] = lo[k] + (hi[k] - lo[k]) * t;
      }
    };

    const lean = { x: 0, y: 0, toX: 0, toY: 0 }; // follows the pointer, slowly
    const pointer = { x: -999, y: -999, toX: 0, toY: 0, on: false, force: 0 }; // glides after the real one, so dots part softly
    let quiet = 0; // steps since anything last moved far

    /** One 1/60 s step. Each dot has its own stiffness, so groups stream, not slide. */
    const step = () => {
      const { spots, calm } = layoutRef.current;
      const room = calm ? 34 : 70; // how far dots keep from the pointer
      let far = 0;
      if (pointer.force < 0.02) [pointer.x, pointer.y] = [pointer.toX, pointer.toY];
      pointer.x += (pointer.toX - pointer.x) * 0.2;
      pointer.y += (pointer.toY - pointer.y) * 0.2;
      pointer.force += (+pointer.on - pointer.force) * 0.07;
      for (let i = 0; i < N; i++) {
        const o = i * 7;
        const v = i * 2;
        const pull = 0.012 + seed[i * 3 + 2] * 0.03;
        const dx = spots[o] - now[o];
        const dy = spots[o + 1] - now[o + 1];
        const swirl = (seed[i * 3 + 1] - 0.5) * 0.02; // bends the path a little
        let vx = (speed[v] + dx * pull - dy * swirl) * 0.8;
        let vy = (speed[v + 1] + dy * pull + dx * swirl) * 0.8;
        const px = now[o] - pointer.x;
        const py = now[o + 1] - pointer.y;
        const near = px * px + py * py;
        if (near < room * room) {
          const d = Math.sqrt(near) + 0.1;
          const push = (1 - d / room) * (calm ? 0.9 : 1.5) * pointer.force;
          vx += (px / d) * push;
          vy += (py / d) * push;
        }
        speed[v] = vx;
        speed[v + 1] = vy;
        now[o] += vx;
        now[o + 1] += vy;
        for (let k = 2; k < 7; k++) now[o + k] += (spots[o + k] - now[o + k]) * 0.07;
        far = Math.max(far, Math.abs(vx), Math.abs(vy));
      }
      quiet = far > 0.03 ? 0 : quiet + 1;
    };

    const uScreen = gl.getUniformLocation(program, "screen");
    const uDpr = gl.getUniformLocation(program, "dpr");
    const draw = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      gl.uniform2f(uScreen, w, h);
      gl.uniform1f(uDpr, dpr);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
      gl.drawArrays(gl.POINTS, 0, N);
    };

    let raf = 0;
    let last = 0;
    let owed = 0;
    let count = 0;
    let seen: Layout | null = null;
    const frame = (t: number) => {
      // a new layout is filled in whole before anything moves towards it
      if (seen !== layoutRef.current) churn(t / 1000, 0, 1);
      seen = layoutRef.current;
      owed = Math.min(50, owed + t - last);
      last = t;
      while (owed >= 16) {
        owed -= 16.667;
        lean.x += (lean.toX - lean.x) * 0.04;
        lean.y += (lean.toY - lean.y) * 0.04;
        churn(t / 1000, count++ % 4, 4);
        step();
      }
      draw();
      // Stop working once everything has settled.
      raf = quiet > 40 && !layoutRef.current.balls.length && !layoutRef.current.flow ? 0 : requestAnimationFrame(frame);
    };
    wakeRef.current = () => {
      if (still) {
        churn(4, 0, 1);
        now.set(layoutRef.current.spots);
        return draw();
      }
      quiet = 0;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current();

    const month = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
    const onMove = (e: PointerEvent) => {
      const tip = tipRef.current;
      if (e.pointerType === "touch" || !tip) return;
      const onText = (e.target as Element).closest("a:not([data-body]), button, [data-text]");
      pointer.on = !onText && !still;
      [pointer.toX, pointer.toY] = [e.clientX, e.clientY];
      lean.toX = (e.clientX / innerWidth) * 2 - 1;
      lean.toY = (e.clientY / innerHeight) * 2 - 1;
      if (!still) wakeRef.current();
      let best = layoutRef.current.calm ? 0 : 500;
      let found = -1;
      const sum = [0, 0, 0, 0]; // the colour around the pointer
      if (!onText)
        for (let i = 0; i < N; i++) {
          const d = (now[i * 7] - e.clientX) ** 2 + (now[i * 7 + 1] - e.clientY) ** 2;
          if (d < best) [best, found] = [d, i];
          if (d > 6400) continue;
          const a = now[i * 7 + 6];
          for (let k = 0; k < 3; k++) sum[k] += now[i * 7 + 3 + k] * a;
          sum[3] += a;
        }
      const under = sum[3] > 12 && opposite(sum.slice(0, 3).map((v) => v / sum[3]), colorsRef.current);
      if (under) document.documentElement.style.setProperty("--under", under);
      else document.documentElement.style.removeProperty("--under");
      tip.style.opacity = found < 0 ? "0" : "1";
      if (found < 0) return;
      tip.textContent = `An hour in ${month.format(DOTS[found].when)}, ${JOBS[DOTS[found].job].org}`;
      const flip = e.clientX > innerWidth - 420;
      tip.style.transform = `translate(${e.clientX + (flip ? -30 : 30)}px, ${e.clientY + 18}px) translateX(${flip ? "-100%" : "0"})`;
    };
    const onLeave = () => {
      pointer.on = false;
      if (tipRef.current) tipRef.current.style.opacity = "0";
    };
    const onPress = (e: PointerEvent) => {
      if (still || (e.target as Element).closest("a, button, [data-text]")) return;
      for (let i = 0; i < N; i++) {
        const dx = now[i * 7] - e.clientX;
        const dy = now[i * 7 + 1] - e.clientY;
        const d = Math.hypot(dx, dy) + 1;
        if (d > 320) continue;
        const kick = (1 - d / 320) * 26;
        speed[i * 2] += (dx / d) * kick;
        speed[i * 2 + 1] += (dy / d) * kick;
      }
      wakeRef.current();
    };
    addEventListener("pointermove", onMove);
    addEventListener("pointerdown", onPress);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onPress);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [still]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        ref={tipRef}
        className="absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-sm text-paper opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}
