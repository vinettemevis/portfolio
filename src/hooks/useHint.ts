import { useRef, useState } from "react";

/**
 * What the visitor is pointing at, or null. A hint only counts at the address it was made on.
 * `pointAt` waits a moment, so passing over things doesn't flicker; `instant` skips the wait on arrival.
 */
export function useHint(address: string, instant: boolean) {
  const [latest, setLatest] = useState<{ address: string; id: string | null }>({ address, id: null });
  const timer = useRef(0);

  const setHint = (id: string | null) => {
    clearTimeout(timer.current);
    setLatest({ address, id });
  };

  const pointAt = (id: string | null) => {
    if (id && instant) return setHint(id);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLatest({ address, id }), id ? 90 : 140);
  };

  return { hint: latest.address === address ? latest.id : null, setHint, pointAt };
}
