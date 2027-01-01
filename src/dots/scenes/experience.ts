import { DOT_COUNT, HOURS, HOURS_A_WEEK, JOB_RANGES } from "@/dots/hours";
import { createLights, fadeAtEnds } from "@/dots/lights";
import { createRibbonPainter, pointOnRibbon } from "@/dots/scenes/ribbon";
import type { Label, Scene, Setting } from "@/dots/types";
import { JOBS, yearsOf } from "@/content/jobs";
import { clamp } from "@/lib/math";
import { toAddress } from "@/routing/views";

/** Experience: a ribbon of every job. Each column of dots is a week. */
export function experienceScene(setting: Setting): Scene {
  const { box, narrow } = setting;
  const paint = createRibbonPainter(setting);
  const lights = createLights(JOBS.map(({ id }) => id));
  const weeks = Math.ceil(DOT_COUNT / HOURS_A_WEEK);
  const middle = box.y + box.h * (narrow ? 0.4 : 0.42);
  const dotSize = clamp(box.w / 490, 1.7, 4);

  return {
    animate: (moment) => {
      const { time, tiltY } = moment;
      lights.follow(moment);
      return (dot) => {
        const { job } = HOURS[dot];
        const { start, end } = JOB_RANGES[job];
        const alongJob = (dot - start) / (end - start);
        const { glow, crest } = lights.glowAt(job, alongJob);
        const slide = (glow * 8 * lights.drift(dot, time) * fadeAtEnds(alongJob)) / box.w;
        const along = Math.floor(dot / HOURS_A_WEEK) / weeks + slide;
        const across = (dot % HOURS_A_WEEK) / (HOURS_A_WEEK - 1) - 0.5;
        const { x, y, shine } = pointOnRibbon(along, across, {
          height: box.h * (0.62 + along * 0.26) * (narrow ? 0.74 : 1),
          wave: box.h * (narrow ? 0.09 : 0.13),
          twist: 9,
          time,
          tiltY,
        });
        paint(dot, box.x - 8 + along * (box.w + 16) + x, middle + y, dotSize, { shine, glow, crest, opacity: lights.opacity(glow) });
      };
    },

    labels: JOBS.map(({ id, org, dates }, job): Label => {
      const { start, end } = JOB_RANGES[job];
      const left = box.x + (start / DOT_COUNT) * box.w;
      const width = ((end - start) / DOT_COUNT) * box.w;
      const halfName = org.length * (narrow ? 3.6 : 5.4) + 8;
      const bottom = box.y + box.h;
      return {
        key: id,
        text: org,
        sub: narrow ? undefined : yearsOf(dates),
        href: toAddress({ page: "experience", item: id }),
        x: clamp(left + width / 2, box.x + halfName, box.x + box.w - halfName),
        y: narrow ? bottom - (id === "wieland" ? 30 : 12) : bottom + 22,
        hit: { x: left, y: box.y, w: width, h: box.h },
      };
    }),
  };
}
