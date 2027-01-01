import { useEffect, useRef } from "react";

/** Where the normal pointer shows instead. Keep in step with `.balled` in index.css. */
const TEXT_AND_BUTTONS = "a:not([data-body]), button, h1, p, [data-name]";

function sizeFor(event: PointerEvent) {
  const target = event.target as Element;
  if (event.pointerType !== "mouse" || target.closest(TEXT_AND_BUTTONS)) return 0;
  if (event.buttons) return 0.75;
  return target.closest("[data-body]") ? 1.5 : 1;
}

/** A small ball that replaces the mouse pointer. It grows over pictures that can be clicked. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current!;
    const ball = cursor.firstElementChild as HTMLElement;
    const resize = (scale: number) => (ball.style.transform = `scale(${scale})`);
    const onPointer = (event: PointerEvent) => {
      cursor.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
      resize(sizeFor(event));
    };
    const onLeave = () => resize(0);

    const events = ["pointermove", "pointerdown", "pointerup"] as const;
    events.forEach((name) => addEventListener(name, onPointer));
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      events.forEach((name) => removeEventListener(name, onPointer));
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
