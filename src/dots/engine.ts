import { moveDots, type Layout } from "@/dots/arrange";
import { DOT_COUNT } from "@/dots/hours";
import { lookAround } from "@/dots/lookAround";
import { createPhysics } from "@/dots/physics";
import { createRenderer } from "@/dots/renderer";
import type { Rgb } from "@/theme/colors";

const STEP = 1000 / 60;

/** What the dots should be doing now. Read on every frame. */
export type Target = { layout: Layout; hint: string | null };
/** What the pointer is over: a dot, or null, and the colour around it, or null. */
type OnLook = (event: PointerEvent, dot: number | null, color: Rgb | null) => void;

/** Everything starts as one dot in the middle of the screen. */
function gatherInMiddle() {
  const dots = new Float32Array(DOT_COUNT * 7);
  for (let dot = 0; dot < DOT_COUNT; dot++) dots.set([innerWidth / 2, innerHeight / 2, 2, 0.87, 0.3, 0.09, 1], dot * 7);
  return dots;
}

/** Keeps the dots moving and drawn. With `still`, they jump into place and stay there. */
export function startEngine(canvas: HTMLCanvasElement, getTarget: () => Target, still: boolean, onLook: OnLook) {
  const dots = gatherInMiddle();
  const renderer = createRenderer(canvas, dots);
  if (!renderer) return null;
  const physics = createPhysics(dots);
  const { pointer } = physics;
  const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 };

  let frame = 0;
  let lastTime = 0;
  let owedTime = 0;
  let steps = 0;
  let quietSteps = 0;
  let drawnLayout: Layout | null = null;

  const momentAt = (time: number) => ({ time, tiltX: tilt.x, tiltY: tilt.y, hint: getTarget().hint });

  /** One step of movement. Each step updates a quarter of the targets, to save work. */
  function step(layout: Layout, seconds: number) {
    tilt.x += (tilt.targetX - tilt.x) * 0.04;
    tilt.y += (tilt.targetY - tilt.y) * 0.04;
    moveDots(layout, momentAt(seconds), steps++ % 4, 4);
    const fastest = physics.step(layout.spots, layout.calm);
    quietSteps = fastest > 0.03 ? 0 : quietSteps + 1;
  }

  function onFrame(time: number) {
    const { layout } = getTarget();
    if (layout !== drawnLayout) moveDots(layout, momentAt(time / 1000));
    drawnLayout = layout;
    owedTime = Math.min(50, owedTime + time - lastTime);
    lastTime = time;
    while (owedTime >= 16) {
      owedTime -= STEP;
      step(layout, time / 1000);
    }
    renderer!.draw();
    const settled = quietSteps > 40 && !layout.animate;
    frame = settled ? 0 : requestAnimationFrame(onFrame);
  }

  /** Starts drawing again after the target has changed. */
  function wake() {
    if (still) {
      const { layout } = getTarget();
      moveDots(layout, momentAt(4));
      dots.set(layout.spots);
      renderer!.draw();
      return;
    }
    quietSteps = 0;
    if (frame) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(onFrame);
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const { clientX, clientY } = event;
    const overText = (event.target as Element).closest("a:not([data-body]), button, [data-text]");
    pointer.present = !overText && !still;
    [pointer.targetX, pointer.targetY] = [clientX, clientY];
    tilt.targetX = (clientX / innerWidth) * 2 - 1;
    tilt.targetY = (clientY / innerHeight) * 2 - 1;
    if (!still) wake();
    const { nearest, color } = overText ? { nearest: null, color: null } : lookAround(dots, clientX, clientY);
    onLook(event, getTarget().layout.calm ? null : nearest, color);
  }

  function onPointerDown(event: PointerEvent) {
    if (still || (event.target as Element).closest("a, button, [data-text]")) return;
    physics.burst(event.clientX, event.clientY);
    wake();
  }

  function onPointerLeave(event: PointerEvent) {
    pointer.present = false;
    onLook(event, null, null);
  }

  addEventListener("pointermove", onPointerMove);
  addEventListener("pointerdown", onPointerDown);
  document.documentElement.addEventListener("pointerleave", onPointerLeave);
  wake();

  return {
    wake,
    stop() {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.destroy();
    },
  };
}
