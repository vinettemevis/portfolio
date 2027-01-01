import { ALL_DOTS, DOT_COUNT } from "@/dots/hours";
import type { Scene, Setting } from "@/dots/types";
import { toRgb } from "@/theme/colors";

/** The one-page version: a strip of sand along the bottom. */
export function everythingScene({ width, height, narrow, theme, place, random }: Setting): Scene {
  const colors = (theme.dots.length ? theme.dots : theme.ramp!).map(toRgb);
  const floor = narrow ? height - 60 : height;
  const deepest = narrow ? 26 : 62;

  ALL_DOTS.forEach((dot) => {
    const x = random() * width;
    const dunes = 1 + 0.35 * Math.sin((x / width) * 7 + 1) + 0.15 * Math.sin((x / width) * 19);
    const depth = Math.min(((DOT_COUNT * 2.4) / width) * dunes, deepest);
    place(dot, x, floor - depth * random(), 1.8, colors[Math.floor(random() * colors.length)], 0.6);
  });
  return {};
}
