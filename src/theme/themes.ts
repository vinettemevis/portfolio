import { toAddress, type View } from "@/routing/views";

export type Theme = {
  from: string; // background, top
  to: string; // background, bottom
  dark?: boolean;
  dots: string[]; // one per job, oldest first
  ramp?: string[]; // for pages coloured by position instead of job
};

const THEMES: Record<string, Theme> = {
  cream: { from: "#F1E7D9", to: "#F6D3A4", dots: ["#A8446A", "#2A1D15", "#D98B1F", "#8F2D08", "#DB4514"] },
  peach: { from: "#F9D6B0", to: "#F4B58B", dots: ["#5B80E3", "#5B80E3", "#1A36AC", "#1A36AC", "#E5330B"] },
  garden: { from: "#08211C", to: "#14493C", dark: true, dots: [], ramp: ["#FFC83D", "#FF2E74", "#FFA9C4"] },
  blush: { from: "#FBDDE2", to: "#F5A9BB", dots: [], ramp: ["#F08A00", "#E0195C", "#0B6B52", "#E87400"] },
  sky: { from: "#E6EFFA", to: "#B3CFF3", dots: ["#7C9DE6", "#4F75DC", "#2C50CC", "#142E9C", "#E5330B"], ramp: ["#FFFFFF"] },
  cobalt: { from: "#1231B4", to: "#0A1A6B", dark: true, dots: ["#B9D0FF", "#FFD25E", "#8FE3D0", "#FFB3C6", "#FF6A3C"], ramp: ["#FFFFFF"] },
  ember: { from: "#EE6A35", to: "#F39350", dots: ["#6B1740", "#2A120A", "#FFE2A8", "#7A1E05", "#FFF6EA"] },
  rust: { from: "#8E2207", to: "#BD4016", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FFE7C7"] },
  coal: { from: "#1B0F0A", to: "#4A1B0C", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FF5E22"] },
  amber: { from: "#F4B455", to: "#F09A45", dots: ["#7D2450", "#2A120A", "#FFF1D8", "#7A1E05", "#CF3509"] },
  cinder: { from: "#4B1206", to: "#7E220B", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FF7A3C", "#FFDDB0", "#FFB84A"] },
  flame: { from: "#FFE0A6", to: "#FFB765", dots: ["#A8446A", "#2A1D15", "#D98B1F", "#8F2D08", "#DB3A0C"] },
  plum: { from: "#2A0E1C", to: "#6B1C2E", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FF6A3C"], ramp: ["#FFC83D", "#FF7A3C", "#FF6FA0", "#A9C4FF"] },
};

/** The theme of each address. */
const THEME_OF: Record<string, string> = {
  "": "cream",
  skills: "garden",
  experience: "sky",
  work: "ember",
  story: "peach",
  contact: "plum",
  everything: "peach",
  "work/recurring": "ember",
  "work/paid-ai": "rust",
  "work/coaching": "coal",
  "work/credits": "amber",
  "work/trainer": "cinder",
  "work/autosync": "flame",
};

/** The theme of a single skill or job that has none of its own. */
const THEME_OF_ITEM_IN: Record<string, string> = { skills: "blush", experience: "cobalt" };

function themeOf(view: View) {
  const own = THEME_OF[toAddress(view).slice(1)];
  return THEMES[own ?? (view.item && THEME_OF_ITEM_IN[view.page]) ?? THEME_OF[view.page]];
}

/** The theme on screen. Home, Work and the one-page version borrow one from whatever is being pointed at or read. */
export function currentTheme(view: View, hint: string | null): Theme {
  if (hint && !view.item) {
    if (view.page === "" || view.page === "everything") return themeOf({ page: hint });
    if (view.page === "work") return themeOf({ page: "work", item: hint });
  }
  return themeOf(view);
}
