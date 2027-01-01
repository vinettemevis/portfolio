import { useEffect, useRef, type ReactNode } from "react";
import { ContactLinks } from "@/components/ContactLinks";
import { Title } from "@/components/Title";
import { JOBS } from "@/content/jobs";
import { PROJECTS } from "@/content/projects";
import { SKILLS } from "@/content/skills";
import { STORY, TRUE_THINGS } from "@/content/story";
import { PORTRAIT_ALT, PORTRAIT_URL } from "@/dots/portrait";
import { oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

/**
 * Reports which part is being read, as the page scrolls. The line that decides
 * moves from the top of the window to the bottom, so the last part is reached.
 */
function usePartBeingRead(onChange: (part: string) => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroller = ref.current!.closest("[data-text]")!;
    const parts = [...ref.current!.querySelectorAll<HTMLElement>("[data-part]")];
    let current = parts[0];

    const onScroll = () => {
      const { top, height } = scroller.getBoundingClientRect();
      const progress = scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      const line = top + height * progress + 1;
      const passed = parts.filter((part) => part.getBoundingClientRect().top <= line);
      const next = passed[passed.length - 1] ?? parts[0];
      if (next === current) return;
      current = next;
      onChange(next.dataset.part!);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);
  return ref;
}

/** A heading on the left and its content on the right. */
const Part = ({ id, title, aside, children }: { id: string; title: string; aside?: ReactNode; children: ReactNode }) => (
  <section data-part={id} className="mt-20 grid gap-6 min-[900px]:grid-cols-[1fr_2fr]">
    <div>
      <h2 className="text-[clamp(28px,3vw,44px)] font-semibold leading-none tracking-[-0.04em]">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

/** One job or project in a list. */
const Entry = ({ href, title, lines }: { href: string; title: string; lines: string[] }) => (
  <div className="space-y-1.5">
    <h3 className="text-xl font-semibold text-ink"><a href={href}>{title}</a></h3>
    {lines.map((line) => <p key={line}>{line}</p>)}
  </div>
);

const Photo = () => (
  <div className="relative mt-8 w-40 min-[900px]:w-56">
    <div className="absolute inset-x-0 bottom-0 aspect-square rounded-full bg-gradient-to-r from-[#FFC83D] to-[#FF6FA0]" />
    <img src={PORTRAIT_URL} width={900} height={961} alt={PORTRAIT_ALT} className="relative w-full" />
  </div>
);

/** The whole site as one page to scroll. Each part takes the colours of its own page. */
export function Everything({ onPoint }: PageProps) {
  const ref = usePartBeingRead(onPoint);
  const list = "max-w-[62ch] space-y-9 leading-relaxed text-ink-soft";
  return (
    <div ref={ref} className="mx-auto max-w-[1100px] pb-16">
      <Title size="large">Everything, top to bottom.</Title>

      <Part id="story" title="Story" aside={<Photo />}>
        <div className="max-w-[62ch] space-y-5 text-[17px] leading-relaxed text-ink-soft">
          {STORY.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <ul className="space-y-1 pt-2">{TRUE_THINGS.map((thing) => <li key={thing}>{thing}</li>)}</ul>
        </div>
      </Part>

      <Part id="experience" title="Experience">
        <div className={list}>
          {[...JOBS].reverse().map(({ id, org, role, dates, what, points }) => (
            <Entry key={id} href={`#experience/${id}`} title={org} lines={[`${role}. ${dates}. ${what}.`, ...points]} />
          ))}
        </div>
      </Part>

      <Part id="work" title="Work">
        <div className={list}>
          {PROJECTS.map(({ id, name, problem, did, result }) => (
            <Entry key={id} href={`#work/${id}`} title={oneLine(name)} lines={[problem, did, result]} />
          ))}
        </div>
      </Part>

      <Part id="skills" title="Skills">
        <dl className="max-w-[62ch] space-y-4 leading-relaxed text-ink-soft">
          {SKILLS.map(({ id, name, line, proof }) => (
            <div key={id}>
              <dt className="font-semibold text-ink"><a href={`#skills/${id}`}>{oneLine(name)}</a></dt>
              <dd>{line} {JOBS.filter((job) => proof[job.id]).reverse().map(({ org }) => org).join(", ")}.</dd>
            </div>
          ))}
        </dl>
      </Part>

      <Part id="contact" title="Contact">
        <div className="-mt-6"><ContactLinks /></div>
      </Part>
    </div>
  );
}
