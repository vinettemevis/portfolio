/** Phones and narrow tablets. */
export const isNarrow = (width: number) => width < 900;

/** Small laptops. */
export const isShort = (height: number) => height < 780;

/** True when the visitor has asked their device for less motion. */
export const prefersStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
