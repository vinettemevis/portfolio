import { JOBS } from "@/content/jobs";
import { PROJECTS } from "@/content/projects";
import { SKILLS } from "@/content/skills";
import { oneLine } from "@/lib/utils";

/** What the address points at: a page, and maybe one item on it. Home is "". */
export type View = { page: string; item?: string };

export const PAGES = [
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "story", label: "Story" },
  { id: "contact", label: "Contact" },
];

/** Pages that have a page of their own for each item. */
const ITEMS: Record<string, { id: string; name: string }[]> = {
  skills: SKILLS,
  experience: JOBS.map((job) => ({ id: job.id, name: job.org })),
  work: PROJECTS,
};

/** Turns a view into an address, like "#skills/ai". */
export const toAddress = ({ page, item }: View) => `#${page}${item ? `/${item}` : ""}`;

/** Turns an address into a view. Unknown addresses go Home. */
export function toView(address: string): View {
  const [page, item] = address.replace(/^#/, "").split("/");
  const exists = item
    ? ITEMS[page]?.some(({ id }) => id === item)
    : page === "everything" || PAGES.some(({ id }) => id === page);
  if (!exists) return { page: "" };
  return item ? { page, item } : { page };
}

/** The name of a view, or undefined for Home. */
export function titleOf({ page, item }: View) {
  if (item) return oneLine(ITEMS[page].find(({ id }) => id === item)!.name);
  if (page === "everything") return "Everything";
  return PAGES.find(({ id }) => id === page)?.label;
}

/** The next or previous view: items step through items, pages through pages. Both loop. */
export function neighbourOf({ page, item }: View, step: 1 | -1): View {
  const ids = item ? ITEMS[page].map(({ id }) => id) : ["", ...PAGES.map(({ id }) => id)];
  const current = Math.max(0, ids.indexOf(item ?? page));
  const next = ids[(current + step + ids.length) % ids.length];
  return item ? { page, item: next } : { page: next };
}

/** A random skill, job or project other than the current one. */
export function randomView(current: View): View {
  const others = Object.entries(ITEMS)
    .flatMap(([page, items]) => items.map(({ id }) => ({ page, item: id })))
    .filter((view) => toAddress(view) !== toAddress(current));
  return others[Math.floor(Math.random() * others.length)];
}

export const goTo = (view: View) => (location.hash = toAddress(view));
