import { useEffect, useState } from "react";

/** The window size, and whether the web font has loaded. */
export function useScreen() {
  const [screen, setScreen] = useState(() => ({ width: innerWidth, height: innerHeight, fontLoaded: false }));
  useEffect(() => {
    const onResize = () => setScreen((current) => ({ ...current, width: innerWidth, height: innerHeight }));
    const onFont = () => setScreen((current) => ({ ...current, fontLoaded: true }));
    addEventListener("resize", onResize);
    document.fonts.load("700 92px 'Instrument Sans'").then(onFont, () => {});
    return () => removeEventListener("resize", onResize);
  }, []);
  return screen;
}
