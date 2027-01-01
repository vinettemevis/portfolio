import { useEffect, useState } from "react";
import type { View } from "@/routing/views";

const GLANCE = 450;

/** Counts the skills the visitor has opened, or pointed at for a moment. */
export function useSeenSkills({ page, item }: View, hint: string | null) {
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const skill = page === "skills" ? item ?? hint : null;

  useEffect(() => {
    if (!skill) return;
    const timer = setTimeout(() => setSeen((current) => new Set(current).add(skill)), item ? 0 : GLANCE);
    return () => clearTimeout(timer);
  }, [skill]);

  return seen.size;
}
