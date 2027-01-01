import { ALL_DOTS } from "@/dots/hours";
import { animatePictures, drawPicture } from "@/dots/drawPicture";
import type { Label, Scene, Setting } from "@/dots/types";
import { PROJECTS } from "@/content/projects";
import { toAddress } from "@/routing/views";

/** Work: every project's picture, one large picture, or a project's result written in dots. */
export function workScene(setting: Setting): Scene {
  if (setting.item) return resultScene(setting);
  return setting.narrow || setting.preview ? galleryScene(setting) : featuredScene(setting);
}

function resultScene(setting: Setting): Scene {
  const project = PROJECTS.find(({ id }) => id === setting.item)!;
  return { animate: animatePictures(setting.spots, [drawPicture(setting, project.number, setting.box, ALL_DOTS)]) };
}

/** The project being pointed at, or the first one. */
function featuredScene(setting: Setting): Scene {
  const { id } = PROJECTS.find((project) => project.id === setting.hint) ?? PROJECTS[0];
  const area = { ...setting.box, h: setting.box.h - 50 };
  const picture = drawPicture(setting, id, area, ALL_DOTS);
  const { x, y, size } = picture;
  return {
    animate: animatePictures(setting.spots, [picture]),
    labels: [{
      key: "open",
      text: "See how I did it",
      href: toAddress({ page: "work", item: id }),
      x,
      y: y + size / 2 + 24,
      hit: { x: x - size / 2, y: y - size / 2, w: size, h: size },
    }],
  };
}

/** All projects in a grid. */
function galleryScene(setting: Setting): Scene {
  const { box, narrow, preview, spots } = setting;
  const columns = !preview ? 2 : narrow ? 3 : 6;
  const cell = { w: box.w / columns, h: box.h / (PROJECTS.length / columns) };
  const nameHeight = preview ? 0 : 36;
  const areas = PROJECTS.map((_, i) => ({
    x: box.x + (i % columns) * cell.w + 10,
    y: box.y + Math.floor(i / columns) * cell.h,
    w: cell.w - 20,
    h: cell.h - nameHeight - 14,
  }));
  const pictures = PROJECTS.map(({ id }, i) =>
    drawPicture(setting, id, areas[i], ALL_DOTS.filter((dot) => dot % PROJECTS.length === i)),
  );
  return {
    animate: animatePictures(spots, pictures),
    labels: PROJECTS.map(({ id, name }, i): Label => ({
      key: id,
      text: name,
      href: toAddress({ page: "work", item: id }),
      x: areas[i].x + areas[i].w / 2,
      y: areas[i].y + areas[i].h + nameHeight / 2,
      hit: areas[i],
    })),
  };
}
