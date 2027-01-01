import { useEffect, useState } from "react";
import { toView } from "@/routing/views";

/** The current view, kept in step with the address bar. */
export function useView() {
  const [view, setView] = useState(() => toView(location.hash));
  useEffect(() => {
    const onChange = () => setView(toView(location.hash));
    addEventListener("hashchange", onChange);
    return () => removeEventListener("hashchange", onChange);
  }, []);
  return view;
}
