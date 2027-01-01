import { Title } from "@/components/Title";
import { DOT_COUNT } from "@/dots/hours";
import { cn } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

const LINKS = [
  { id: "skills", text: "Eight skills" },
  { id: "experience", text: "Five jobs" },
  { id: "work", text: "Six projects" },
  { id: "contact", text: "One person" },
];

/** Home. Pointing at a link previews that page's picture. */
export function Home({ hint, onPoint }: PageProps) {
  return (
    <div className="min-[900px]:flex min-[900px]:h-full min-[900px]:flex-col min-[900px]:justify-between">
      <Title size="huge">I turn messy problems into products people actually use.</Title>
      <div className="min-[900px]:flex min-[900px]:items-end min-[900px]:justify-between min-[900px]:gap-10 min-[900px]:pb-7 short:pb-3">
        <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-0 min-[900px]:text-[17px] short:text-[15px]">
          I&rsquo;m a product manager at CallHub in Bengaluru. These {DOT_COUNT.toLocaleString("en")} dots are every hour
          I&rsquo;ve worked since July 2017, give or take. See what they became:
        </p>
        <ul className="mt-4 flex flex-wrap justify-between gap-x-2.5 min-[900px]:mt-0 min-[900px]:flex-nowrap min-[900px]:gap-x-[2.2vw]">
          {LINKS.map(({ id, text }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && onPoint(id)}
                onPointerLeave={() => onPoint(null)}
                onFocus={() => onPoint(id)}
                onBlur={() => onPoint(null)}
                className={cn(
                  "block whitespace-nowrap py-2 text-[15px] font-semibold tracking-tight underline decoration-2 underline-offset-[6px] transition-[opacity,text-decoration-color] duration-500 min-[900px]:text-[clamp(20px,2vw,32px)]",
                  hint === id ? "decoration-ink" : "decoration-ink/25",
                  hint && hint !== id && "opacity-60",
                )}
              >
                {text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
