import { HOURS } from "@/dots/hours";
import type { Setting } from "@/dots/types";
import { mixColors, toRgb } from "@/theme/colors";

type Silk = { height: number; wave: number; twist: number; time: number; tiltY: number };

/** A point on a waving, twisting ribbon. `along` runs from 0 to 1, `across` from -0.5 to 0.5. */
export function pointOnRibbon(along: number, across: number, { height, wave, twist, time, tiltY }: Silk) {
  const turn = along * twist + time * 0.18 + Math.sin(along * 4 - time * 0.12) * 0.8;
  const sway = Math.sin(along * 5.2 - time * 0.22) + Math.sin(along * 11 + time * 0.15) * 0.25 + tiltY * 0.15;
  return {
    x: across * Math.sin(turn) * height * 0.3,
    y: sway * wave + across * height * Math.cos(turn),
    shine: 0.5 + 0.5 * Math.sin(turn + across * 2.2),
  };
}

type Light = { shine: number; glow: number; crest: number; opacity: number };

/** Returns a function that places a dot in its job's colour, brighter where the ribbon shines. */
export function createRibbonPainter({ theme, jobColors, place }: Setting) {
  const highlight = toRgb(theme.ramp![0]);
  return (dot: number, x: number, y: number, size: number, { shine, glow, crest, opacity }: Light) => {
    const brightness = Math.min(1, shine ** 2 * 0.6 * (1 - glow * 0.5) + crest * 0.35);
    const color = mixColors(jobColors[HOURS[dot].job], highlight, brightness);
    place(dot, x, y, size * (0.8 + shine * 0.4) * (1 + glow * 0.15), color, opacity);
  };
}
