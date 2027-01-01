import { JOBS, PROJECTS, SKILLS, plain } from "@/data";

export const NAV = [
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "story", label: "Story" },
  { id: "contact", label: "Contact" },
];

const NAMES: Record<string, { id: string; name: string }[]> = {
  skills: SKILLS,
  experience: JOBS.map((j) => ({ id: j.id, name: j.org })), // as the ribbon runs, oldest first
  work: PROJECTS,
};

export type View = { page: string; item?: string };

/** "#skills/ai" to a view. Anything unknown goes home. */
export function parse(hash: string): View {
  const [page, item] = hash.replace(/^#/, "").split("/");
  if (item) return NAMES[page]?.some((x) => x.id === item) ? { page, item } : { page: "" };
  return page === "everything" || NAV.some((n) => n.id === page) ? { page } : { page: "" };
}
export const href = (v: View) => `#${v.page}${v.item ? `/${v.item}` : ""}`;

export const title = ({ page, item }: View) =>
  item
    ? plain(NAMES[page].find((x) => x.id === item)!.name)
    : page === "everything"
      ? "Everything"
      : NAV.find((n) => n.id === page)?.label;

/** The neighbour of a view: the next skill from a skill, the next page from a page. */
export function beside({ page, item }: View, step: 1 | -1): View {
  const ids = item ? NAMES[page].map((x) => x.id) : ["", ...NAV.map((n) => n.id)];
  const next = ids[(Math.max(0, ids.indexOf(item ?? page)) + step + ids.length) % ids.length];
  return item ? { page, item: next } : { page: next };
}

/** Any skill, job or project except the current one. */
export function anywhere(now: View): View {
  const all = Object.entries(NAMES).flatMap(([page, xs]) => xs.map((x) => ({ page, item: x.id })));
  const rest = all.filter((v) => href(v) !== href(now));
  return rest[Math.floor(Math.random() * rest.length)];
}

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Colours. `dots` go to JOBS in order, oldest job first. */
export type Theme = { from: string; to: string; dark?: boolean; dots: string[]; ramp?: string[] };
const T: Record<string, Theme> = {
  cream: { from: "#F1E7D9", to: "#F6D3A4", dots: ["#A8446A", "#2A1D15", "#D98B1F", "#8F2D08", "#DB4514"] },
  // Story: blue for testing and red for product, as on Experience, in three chapters.
  peach: { from: "#F9D6B0", to: "#F4B58B", dots: ["#5B80E3", "#5B80E3", "#1A36AC", "#1A36AC", "#E5330B"] },
  // Skills: a pink flower in a dark garden, then inside the flower.
  garden: { from: "#08211C", to: "#14493C", dark: true, dots: [], ramp: ["#FFC83D", "#FF2E74", "#FFA9C4"] },
  blush: { from: "#FBDDE2", to: "#F5A9BB", dots: [], ramp: ["#F08A00", "#E0195C", "#0B6B52", "#E87400"] },
  // Experience: blue for the testing years, red for product, then the same inside out.
  sky: { from: "#E6EFFA", to: "#B3CFF3", dots: ["#7C9DE6", "#4F75DC", "#2C50CC", "#142E9C", "#E5330B"], ramp: ["#FFFFFF"] },
  cobalt: { from: "#1231B4", to: "#0A1A6B", dark: true, dots: ["#B9D0FF", "#FFD25E", "#8FE3D0", "#FFB3C6", "#FF6A3C"], ramp: ["#FFFFFF"] },
  // Work is fire, and each project is a different heat of it.
  ember: { from: "#EE6A35", to: "#F39350", dots: ["#6B1740", "#2A120A", "#FFE2A8", "#7A1E05", "#FFF6EA"] },
  rust: { from: "#8E2207", to: "#BD4016", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FFE7C7"] },
  coal: { from: "#1B0F0A", to: "#4A1B0C", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FF5E22"] },
  amber: { from: "#F4B455", to: "#F09A45", dots: ["#7D2450", "#2A120A", "#FFF1D8", "#7A1E05", "#CF3509"] },
  cinder: { from: "#4B1206", to: "#7E220B", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FF7A3C", "#FFDDB0", "#FFB84A"] },
  flame: { from: "#FFE0A6", to: "#FFB765", dots: ["#A8446A", "#2A1D15", "#D98B1F", "#8F2D08", "#DB3A0C"] },
  // Contact: gold, ember, petal and sky, one from each page.
  plum: { from: "#2A0E1C", to: "#6B1C2E", dark: true, dots: ["#FF9AA8", "#FFF6EA", "#FFB13B", "#FFDDB0", "#FF6A3C"], ramp: ["#FFC83D", "#FF7A3C", "#FF6FA0", "#A9C4FF"] },
};
const PAGE: Record<string, keyof typeof T> = {
  "": "cream",
  skills: "garden",
  experience: "sky",
  work: "ember",
  story: "peach",
  contact: "plum",
  everything: "peach", // where its first part, Story, starts
  "work/recurring": "ember",
  "work/paid-ai": "rust",
  "work/coaching": "coal",
  "work/credits": "amber",
  "work/trainer": "cinder",
  "work/autosync": "flame",
};
const INSIDE: Record<string, keyof typeof T> = { skills: "blush", experience: "cobalt" };
export const theme = (v: View) => T[PAGE[href(v).slice(1)] ?? (v.item && INSIDE[v.page]) ?? PAGE[v.page]];

// The painter's wheel, where red faces green, blue faces orange and yellow faces
// violet: screen hue on the left, place on the wheel on the right.
const WHEEL = [[0, 0], [60, 120], [120, 180], [240, 240], [360, 360]];
const along = (x: number, from: 0 | 1) => {
  const k = WHEEL.findIndex((p) => x <= p[from]) || 1;
  const [a, b] = [WHEEL[k - 1], WHEEL[k]];
  return a[1 - from] + ((x - a[from]) / (b[from] - a[from])) * (b[1 - from] - a[1 - from]);
};

/** The colour facing `rgb` (0 to 1) on the wheel, light or deep enough to show on the page. Greys have none. */
export function opposite([r, g, b]: number[], { from, dark }: Theme) {
  const top = Math.max(r, g, b);
  const c = top - Math.min(r, g, b);
  if (c < 0.12) return null;
  const sixth = top === r ? (g - b) / c : top === g ? 2 + (b - r) / c : 4 + (r - g) / c;
  const hue = along((along((sixth * 60 + 360) % 360, 0) + 180) % 360, 1);
  const [R, G, B] = rgb(from);
  return `hsl(${Math.round(hue)} 85% ${dark ? 70 : R * 0.3 + G * 0.59 + B * 0.11 > 0.75 ? 44 : 27}%)`;
}

/** What's on show: Home and Work try on the page being pointed at, and the one-page version the part being read. */
export const showing = (v: View, hint: string | null): View =>
  v.item || !hint ? v : v.page === "" || v.page === "everything" ? { page: hint } : v.page === "work" ? { page: "work", item: hint } : v;
