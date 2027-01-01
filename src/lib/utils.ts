/** Joins class names and skips the empty ones. */
export const cn = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

/** Puts a name with a line break on one line. */
export const oneLine = (name: string) => name.replace("\n", " ");

/** The easing curve shared by every transition. */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
