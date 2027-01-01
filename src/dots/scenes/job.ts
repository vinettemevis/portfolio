import { HOURS, JOB_RANGES } from "@/dots/hours";
import { createLights, fadeAtEnds } from "@/dots/lights";
import { createRibbonPainter, pointOnRibbon } from "@/dots/scenes/ribbon";
import type { Label, Scene, Setting } from "@/dots/types";
import { JOBS } from "@/content/jobs";
import { SKILLS, skillsOfJob } from "@/content/skills";
import { mix, smoothStep } from "@/lib/math";
import { oneLine } from "@/lib/utils";
import { toAddress } from "@/routing/views";

const HIDDEN = { shine: 0, glow: 0, crest: 0, opacity: 0 };

/** One job: its part of the ribbon, coming apart into a strand for each skill. */
export function jobScene(setting: Setting): Scene {
  const { box, narrow, item } = setting;
  const open = JOBS.findIndex(({ id }) => id === item);
  const { start, end } = JOB_RANGES[open];
  const skills = skillsOfJob(item!);
  const strandOf = SKILLS.map((skill) => skills.indexOf(skill));
  const paint = createRibbonPainter(setting);
  const lights = createLights(skills.map(({ id }) => id));

  const dotsPerStrand = (end - start) / skills.length;
  const rows = Math.max(6, Math.round(Math.sqrt(dotsPerStrand / 9)));
  const columns = Math.ceil(dotsPerStrand / rows);
  const dotSize = narrow ? 2 : Math.min(6.5, 3.6 + 2600 / (end - start));
  const strandHeight = Math.min(box.h * 0.5, (box.h / skills.length) * (skills.length > 1 ? 1.1 : 0.9));

  const middle = box.y + box.h / 2;
  const gap = box.h / skills.length;
  const strandY = (strand: number) => (strand - (skills.length - 1) / 2) * gap;
  const right = narrow ? box.x + box.w * 0.7 : Math.min(box.w * 0.8, box.w - 254);

  /** Parks the dots of other jobs off screen, earlier jobs to the left. */
  const hide = (dot: number) => {
    const offset = 60 + ((dot * 7) % 400);
    paint(dot, dot < start ? -offset : box.w + offset, middle + ((dot % 40) - 20) * 4, 2, HIDDEN);
  };

  return {
    animate: (moment) => {
      const { time, tiltY } = moment;
      lights.follow(moment);
      return (dot) => {
        if (HOURS[dot].job !== open) return hide(dot);
        const strand = strandOf[HOURS[dot].skill];
        const n = Math.floor((dot - start) / skills.length);
        const { glow, crest } = lights.glowAt(strand, n / dotsPerStrand);
        const slide = glow * 0.006 * lights.drift(dot, time) * fadeAtEnds(n / dotsPerStrand);
        const along = Math.floor(n / rows) / columns + slide;
        const across = (n % rows) / (rows - 1) - 0.5;
        const apart = smoothStep(0.12, 0.72, along);
        const { x, y, shine } = pointOnRibbon(along + strand * 0.13 * (1 - apart * 0.5), across, {
          height: strandHeight * (1 - apart * 0.35) + (1 - apart) * box.h * 0.16,
          wave: box.h * 0.15 * (1 - apart) + 3,
          twist: 10,
          time,
          tiltY,
        });
        paint(dot, mix(box.x, right, along) - 10 + x, middle + strandY(strand) * apart + y, dotSize, {
          shine, glow, crest, opacity: lights.opacity(glow),
        });
      };
    },

    labels: skills.map(({ id, name }, strand): Label => ({
      key: id,
      text: narrow ? name : oneLine(name),
      href: toAddress({ page: "skills", item: id }),
      x: right + (narrow ? 8 : 22),
      y: middle + strandY(strand),
      side: "right",
      hit: { x: box.w * 0.4, y: middle + strandY(strand) - gap / 2, w: box.x + box.w * 0.6, h: gap },
    })),
  };
}
