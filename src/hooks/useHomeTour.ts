import { useEffect, useRef } from "react";

const STOPS = ["skills", "experience", "work", "contact", null];
const FIRST_STOP = 3600;
const STOP_DURATION = 3200;

let hasToured = false;

/** Previews each page on Home once, if the visitor does nothing. Returns a function that ends it. */
export function useHomeTour(page: string, still: boolean, setHint: (id: string | null) => void) {
  const timers = useRef<number[]>([]);
  const endTour = () => timers.current.splice(0).forEach(clearTimeout);

  useEffect(() => {
    if (page !== "" || still || hasToured) return;
    timers.current = STOPS.map((stop, i) =>
      window.setTimeout(() => {
        hasToured = true;
        setHint(stop);
      }, FIRST_STOP + i * STOP_DURATION),
    );
    return endTour;
  }, [page, still]);

  return endTour;
}
