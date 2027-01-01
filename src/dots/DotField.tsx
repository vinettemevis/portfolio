import { useEffect, useRef } from "react";
import { JOBS } from "@/content/jobs";
import type { Layout } from "@/dots/arrange";
import { startEngine } from "@/dots/engine";
import { HOURS } from "@/dots/hours";
import { oppositeColor } from "@/theme/colors";
import type { Theme } from "@/theme/themes";

const MONTH = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });

const describeHour = (dot: number) => {
  const { when, job } = HOURS[dot];
  return `An hour in ${MONTH.format(when)}, ${JOBS[job].org}`;
};

/** Writes the tooltip next to the pointer, or hides it when there is no dot. */
function showTooltip(tooltip: HTMLElement, { clientX, clientY }: PointerEvent, dot: number | null) {
  tooltip.style.opacity = dot === null ? "0" : "1";
  if (dot === null) return;
  tooltip.textContent = describeHour(dot);
  const onLeft = clientX > innerWidth - 420;
  const x = clientX + (onLeft ? -30 : 30);
  tooltip.style.transform = `translate(${x}px, ${clientY + 18}px) translateX(${onLeft ? "-100%" : "0"})`;
}

/** Sets or clears the CSS variable the cursor takes its colour from. */
function setCursorColor(color: string | null) {
  const { style } = document.documentElement;
  if (color) style.setProperty("--under", color);
  else style.removeProperty("--under");
}

type Props = { layout: Layout; hint: string | null; theme: Theme; still: boolean };

/** The full-screen canvas with every dot, and the tooltip that says which hour a dot is. */
export function DotField(props: Props) {
  const { layout, hint, theme, still } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startEngine>>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    engine.current = startEngine(canvas.current!, () => latest.current, still, (event, dot, color) => {
      const { from, dark } = latest.current.theme;
      showTooltip(tooltip.current!, event, dot);
      setCursorColor(color && oppositeColor(color, from, dark));
    });
    return () => engine.current?.stop();
  }, [still]);

  useEffect(() => {
    engine.current?.wake();
    tooltip.current!.style.opacity = "0";
  }, [layout, hint]);

  useEffect(() => setCursorColor(null), [theme]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <canvas ref={canvas} className="h-full w-full" />
      <div
        ref={tooltip}
        className="absolute left-0 top-0 z-10 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-sm text-paper opacity-0 transition-opacity duration-200"
      />
    </div>
  );
}
