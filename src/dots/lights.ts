import { prefersStill } from "@/lib/device";
import { TAU, clamp, smoothStep, spread } from "@/lib/math";
import type { Moment } from "@/dots/types";

/**
 * Lights up the part of a picture being pointed at and dims the rest.
 * `ids` names the parts, in the same order as the indexes given to `glowAt`.
 */
export function createLights(ids: string[]) {
  const still = prefersStill();
  const lit = ids.map(() => 0);
  let dimmed = 0;
  let lastTime: number | null = null;

  return {
    /** Moves every light towards what is being pointed at. Call once per moment. */
    follow({ time, hint }: Moment) {
      const elapsed = lastTime === null ? 0 : Math.min(0.1, time - lastTime);
      lastTime = time;
      const approach = (value: number, target: number, seconds: number) =>
        still ? target : value + clamp(target - value, -elapsed / seconds, elapsed / seconds);

      const pointedAt = ids.indexOf(hint ?? "");
      lit.forEach((value, part) => {
        lit[part] = part === pointedAt ? approach(value, 1, 1.1) : approach(value, 0, 0.9);
      });
      dimmed = approach(dimmed, pointedAt >= 0 ? 1 : 0, 0.9);
    },

    /** How lit a dot is, `along` the part from 0 to 1. `crest` is the bright edge passing through. */
    glowAt(part: number, along: number) {
      const edge = smoothStep(0, 1, lit[part]) * 1.6;
      const glow = 1 - smoothStep(edge - 0.6, edge, along);
      return { glow, crest: 4 * glow * (1 - glow) };
    },

    /** A slow sway from -1 to 1, at a different pace for each dot. */
    drift(dot: number, time: number) {
      const own = spread(dot);
      return still ? 0 : Math.sin(time * (0.7 + own * 0.8) + own * 40);
    },

    /** The opacity of a dot, lower when another part is lit. */
    opacity: (glow: number) => 1 - 0.7 * smoothStep(0, 1, dimmed) * (1 - glow),
  };
}

/** 0 at both ends of a part and 1 in the middle, so drifting dots stay inside it. */
export const fadeAtEnds = (along: number) => Math.sin((along * TAU) / 2);
