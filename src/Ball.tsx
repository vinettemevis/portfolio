import { useEffect, useRef } from "react";

/** Real words and buttons, where the normal pointer does a better job. Matches `.balled` in index.css. */
const WORDS = "a:not([data-body]), button, h1, p, [data-name]";

/**
 * A small ball in place of the mouse pointer, in the colour opposite
 * the dots under it (`--under`), or else the page (`--ball`). It sits exactly on the pointer, and grows over a picture
 * that can be clicked.
 */
export function Ball() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const spot = ref.current!;
    const dot = spot.firstElementChild as HTMLElement;
    const size = (n: number) => (dot.style.transform = `scale(${n})`);
    const onMove = (e: PointerEvent) => {
      const on = e.target as Element;
      spot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      size(e.pointerType !== "mouse" || on.closest(WORDS) ? 0 : e.buttons ? 0.75 : on.closest("[data-body]") ? 1.5 : 1);
    };
    const onLeave = () => size(0);
    const names = ["pointermove", "pointerdown", "pointerup"] as const;
    names.forEach((n) => addEventListener(n, onMove));
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      names.forEach((n) => removeEventListener(n, onMove));
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-30">
      <div
        className="absolute -left-2 -top-2 h-4 w-4 rounded-full border-2 border-[var(--spot)] bg-[var(--under,var(--ball))] bg-clip-padding [transition:transform_.45s_cubic-bezier(.16,1,.3,1),background-color_.7s_ease]"
        style={{ transform: "scale(0)" }}
      />
    </div>
  );
}
