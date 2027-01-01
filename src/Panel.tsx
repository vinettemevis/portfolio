import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CHAPTERS, DOTS, EMAIL, JOBS, LINKEDIN, PROJECTS, QUOTE, RESUME, SKILLS, STORY, TRUE_THINGS, plain, type Job } from "@/data";
import type { View } from "@/views";
import { EASE, cn } from "@/lib/utils";

let arrived = false; // the first page shouldn't grab focus

/** The page heading. Takes focus on a page change, so screen readers announce it. */
function Title({ children, big, small, huge, accent = 99 }: { children: string; big?: boolean; small?: boolean; huge?: boolean; accent?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (arrived) ref.current?.focus({ preventScroll: true });
    arrived = true;
  }, []);
  const words = children.split(" ");
  return (
    <h1
      ref={ref}
      tabIndex={-1}
      aria-label={children}
      className={cn(
        "font-semibold tracking-[-0.045em] outline-none [text-wrap:balance]",
        huge ? "text-[clamp(36px,min(7.2vw,12vh),150px)] leading-[0.94] short:text-[min(7vw,10.5vh)]" : small ? "text-[clamp(30px,3vw,54px)] leading-none" : big ? "text-[clamp(36px,5.3vw,96px)] leading-[0.94]" : "text-[clamp(34px,4.4vw,76px)] leading-[0.96]",
      )}
    >
      <span aria-hidden>
        {words.map((word, i) => (
          <span key={i} className={cn("inline-block [clip-path:inset(-0.05em_-0.1em_-0.16em)]", i >= accent && "text-[#D42C05]")}>
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.05 + i * 0.035, ease: EASE }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 && "\u00a0"}
          </span>
        ))}
      </span>
    </h1>
  );
}

const Body = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-6 min-[900px]:text-[17px] short:mt-3 short:space-y-2.5 short:text-[15px]">{children}</div>
);

const Key = ({ children }: { children: ReactNode }) => <p className="text-[15px]">{children}</p>;

/** Three ways into the same dots. Pointing at one tries it on. */
const DOORS = [["skills", "Eight skills"], ["experience", "Five jobs"], ["work", "Six projects"], ["contact", "One person"]];

const Strong = ({ children, href }: { children: ReactNode; href?: string }) => {
  const Tag = href ? "a" : "p";
  return (
    <Tag href={href} className={cn("font-semibold text-ink", href && "underline decoration-ink/40 underline-offset-4 hover:decoration-ink")}>
      {children}
    </Tag>
  );
};

type Hint = (id: string | null) => void;
/** The words that change with whatever is being pointed at. Keeps its height, so nothing below it moves. */
const Told = ({ by, children }: { by: string | null; children: ReactNode }) => (
  <div className="mt-4 text-[16px] leading-relaxed text-ink-soft [text-wrap:balance] min-[900px]:mt-6 min-[900px]:min-h-[5.6em] min-[900px]:text-[20px] min-[900px]:leading-snug">
    <motion.div key={by ?? ""} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      {children}
    </motion.div>
  </div>
);

type Link = { href: string; text: string };

const Chips = ({ title, links }: { title: string; links: Link[] }) =>
  links.length > 0 && (
    <div>
      <Strong>{title}</Strong>
      <ul className="mt-1 flex flex-wrap gap-x-5">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="inline-block py-1.5 short:py-1 font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              {l.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

const skillLinks = (ids: string[]) => ids.map((id) => ({ href: `#skills/${id}`, text: plain(SKILLS.find((s) => s.id === id)!.name) }));
const projectLinks = (skill?: string) =>
  PROJECTS.filter((p) => !skill || p.skills.includes(skill)).map((p) => ({ href: `#work/${p.id}`, text: plain(p.name) }));

const hours = (n: number) => n.toLocaleString("en");

function Skill({ id }: { id: string }) {
  const index = SKILLS.findIndex((s) => s.id === id);
  const s = SKILLS[index];
  const jobs = JOBS.filter((j) => s.proof[j.id]).reverse();
  return (
    <>
      <Title>{plain(s.name)}</Title>
      <Body>
        <p>{s.line}</p>
        {jobs.map((j) => (
          <div key={j.id}>
            <Strong href={`#experience/${j.id}`}>{j.org}</Strong>
            <p>{s.proof[j.id]}</p>
          </div>
        ))}
        <Chips title="See it in" links={projectLinks(id)} />
        <Key>The petal is every hour I&rsquo;ve put into this, oldest at the base.</Key>
      </Body>
    </>
  );
}

function Experience({ job, hint }: { job: Job; hint: string | null }) {
  const skill = SKILLS.find((s) => s.id === hint);
  return (
    <div className="min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-16">
      <div>
        <Title big>{job.org}</Title>
        <Body>
          <div>
            <Strong>{job.role}</Strong>
            <p>{job.dates}. {job.what}.</p>
          </div>
        </Body>
      </div>
      <Body>
        {/* pointing at a strand says what the job had to do with that skill */}
        <motion.div key={skill?.id ?? ""} className="space-y-4 short:space-y-2.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
          {skill ? <div><Strong>{plain(skill.name)}</Strong><p>{skill.proof[job.id]}</p></div> : job.points.map((p) => <p key={p}>{p}</p>)}
          {!skill && job.id === "callhub" && <p><Strong href="#work">See the six things I shipped</Strong></p>}
        </motion.div>
      </Body>
    </div>
  );
}

function Project({ id }: { id: string }) {
  const p = PROJECTS.find((x) => x.id === id)!;
  return (
    <>
      <p className="text-[19px] font-semibold leading-snug tracking-tight min-[900px]:text-[clamp(20px,1.9vw,30px)]">
        <span className="sr-only">{p.number} </span>
        {p.means}
      </p>
      <div className="mt-6 min-[900px]:mt-[3.5vh] short:mt-3 min-[900px]:grid min-[900px]:grid-cols-[1.25fr_1fr_1fr_1fr] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-x-10">
        <Title small>{plain(p.name)}</Title>
        {[["The problem", p.problem], ["What I did", p.did], ["What changed", p.result]].map(([k, v]) => (
          <div key={k} className="mt-5 space-y-1 text-[16px] leading-relaxed text-ink-soft min-[900px]:row-span-2 min-[900px]:mt-0 min-[900px]:text-[17px] short:text-[15px] short:leading-normal">
            <Strong>{k}</Strong>
            <p>{v}</p>
          </div>
        ))}
        {/* last to read, but under the name where there's room */}
        <div className="mt-5 text-[16px] min-[900px]:col-start-1 min-[900px]:row-start-2 short:mt-3 short:text-[15px]">
          <Chips title="Skills behind it" links={skillLinks(p.skills)} />
        </div>
      </div>
    </>
  );
}

function Links() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const wait = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(wait);
  }, [copied]);
  return (
    <div className="mt-6 space-y-2">
      <div className="flex gap-2">
        <a href={`mailto:${EMAIL}`} className="chip chip-solid">{EMAIL}</a>
        {/* for anyone whose browser has no mail app behind it */}
        <button type="button" aria-label="Copy email address" onClick={() => navigator.clipboard?.writeText(EMAIL).then(() => setCopied(true), () => {})} title="Copy email address" className="chip w-11 justify-center !px-0">
          <svg aria-hidden viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
            <path d={copied ? "M5 12.5l4.5 4.5L19 7.5" : "M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM4 14V6a2 2 0 0 1 2-2h8"} />
          </svg>
        </button>
        <span role="status" className="sr-only">{copied && "Email address copied"}</span>
      </div>
      <div className="flex gap-2">
        <a href={RESUME} download className="chip">Resume</a>
        {/* LinkedIn's own logo and colours, from simple-icons. Leave it as it is. */}
        <a href={LINKEDIN} target="_blank" rel="noreferrer noopener" aria-label="LinkedIn" title="LinkedIn" className="grid h-11 w-11 place-items-center">
          <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8">
            <path fill="#fff" d="M2 2h20v20H2z" />
            <path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
          </svg>
        </a>
      </div>
    </div>
  );
}

/** The whole site as plain reading, for anyone who would rather scroll. */
function Everything({ onHint }: { onHint: Hint }) {
  const ref = useRef<HTMLDivElement>(null);
  // Each part wears its own page's colours while it's being read. The line that
  // decides slides from the top of the window to the bottom, so the last part gets a turn.
  useEffect(() => {
    const box = ref.current!.closest("[data-text]")!;
    let now = "story";
    const read = () => {
      const { top, height } = box.getBoundingClientRect();
      const line = top + height * (box.scrollTop / Math.max(1, box.scrollHeight - box.clientHeight));
      const part = [...ref.current!.querySelectorAll("[data-part]")].filter((s) => s.getBoundingClientRect().top <= line + 1).pop()?.getAttribute("data-part") ?? "story";
      if (part !== now) onHint((now = part));
    };
    box.addEventListener("scroll", read, { passive: true });
    return () => box.removeEventListener("scroll", read);
  }, []);
  const part = "mt-20 grid gap-6 min-[900px]:grid-cols-[1fr_2fr]";
  const h2 = "text-[clamp(28px,3vw,44px)] font-semibold leading-none tracking-[-0.04em]";
  return (
    <div ref={ref} className="mx-auto max-w-[1100px] pb-16">
      <Title big>Everything, top to bottom.</Title>
      <section data-part="story" className={part}>
        <div>
          <h2 className={h2}>Story</h2>
          {/* the cut-out over a disc in Contact's gold and pink */}
          <div className="relative mt-8 w-40 min-[900px]:w-56">
            <div className="absolute inset-x-0 bottom-0 aspect-square rounded-full bg-gradient-to-r from-[#FFC83D] to-[#FF6FA0]" />
            <img src="/vinette.webp" width={900} height={961} alt="Vinette, smiling at the camera" className="relative w-full" />
          </div>
        </div>
        <div className="max-w-[62ch] space-y-5 text-[17px] leading-relaxed text-ink-soft">
          {STORY.map((p) => <p key={p}>{p}</p>)}
          <ul className="space-y-1 pt-2">{TRUE_THINGS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </section>
      <section data-part="experience" className={part}>
        <h2 className={h2}>Experience</h2>
        <div className="max-w-[62ch] space-y-9 leading-relaxed text-ink-soft">
          {[...JOBS].reverse().map((j) => (
            <div key={j.id} className="space-y-1.5">
              <h3 className="text-xl font-semibold text-ink"><a href={`#experience/${j.id}`}>{j.org}</a></h3>
              <p>{j.role}. {j.dates}. {j.what}.</p>
              {j.points.map((p) => <p key={p}>{p}</p>)}
            </div>
          ))}
        </div>
      </section>
      <section data-part="work" className={part}>
        <h2 className={h2}>Work</h2>
        <div className="max-w-[62ch] space-y-9 leading-relaxed text-ink-soft">
          {PROJECTS.map((p) => (
            <div key={p.id} className="space-y-1.5">
              <h3 className="text-xl font-semibold text-ink"><a href={`#work/${p.id}`}>{plain(p.name)}</a></h3>
              <p>{p.problem}</p>
              <p>{p.did}</p>
              <p>{p.result}</p>
            </div>
          ))}
        </div>
      </section>
      <section data-part="skills" className={part}>
        <h2 className={h2}>Skills</h2>
        <dl className="max-w-[62ch] space-y-4 leading-relaxed text-ink-soft">
          {SKILLS.map((s) => (
            <div key={s.id}>
              <dt className="font-semibold text-ink"><a href={`#skills/${s.id}`}>{plain(s.name)}</a></dt>
              <dd>{s.line} {JOBS.filter((j) => s.proof[j.id]).reverse().map((j) => j.org).join(", ")}.</dd>
            </div>
          ))}
        </dl>
      </section>
      <section data-part="contact" className={part}>
        <h2 className={h2}>Contact</h2>
        <div className="-mt-6"><Links /></div>
      </section>
    </div>
  );
}

type Props = { view: View; hint: string | null; onHint: Hint; wide: boolean; met: number };

function content({ view: { page, item }, hint, onHint, wide, met }: Props) {
  const skill = SKILLS.find((s) => s.id === hint);
  const job = JOBS.find((j) => j.id === hint);
  if (page === "skills" && item) return <Skill id={item} />;
  if (page === "experience" && item) return <Experience job={JOBS.find((j) => j.id === item)!} hint={hint} />;
  if (page === "work" && item) return <Project id={item} />;
  switch (page) {
    case "skills":
      return (
        <>
          <Title>Eight things I get hired for.</Title>
          <Told by={hint}>
            {skill ? <><Strong>{plain(skill.name)}</Strong><p>{skill.line}</p></> : met === SKILLS.length ? (
              <><p>You&rsquo;ve seen all eight.</p><Strong href="#contact">Tell me what you&rsquo;re building</Strong></>
            ) : (
              <p>Each petal is a skill, each dot an hour of it. Pick one.</p>
            )}
          </Told>
        </>
      );
    case "experience":
      return (
        <div className="min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-12 min-[1200px]:grid-cols-[1.5fr_1fr]">
          <Title big accent={4}>Seven years breaking software, two building it.</Title>
          <Told by={hint}>
            {job ? <><Strong>{job.role}</Strong><p>{job.dates}. {job.points[0]}</p></> : (
              <p>A column of dots for every week since July 2017. It turns red where I moved into product. Pick a job.</p>
            )}
          </Told>
        </div>
      );
    case "work": {
      if (!wide)
        return (
          <>
            <Title>Six things I shipped at CallHub.</Title>
            <Body>
              <p>Each one started with something people were doing by hand, guessing at, or giving away.</p>
            </Body>
          </>
        );
      const on = PROJECTS.find((p) => p.id === hint) ?? PROJECTS[0];
      return (
        <div className="flex h-full flex-col pt-5">
          <Title small>Six things I shipped at CallHub.</Title>
          <div className="my-auto">
          <ul className="w-max">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a
                  href={`#work/${p.id}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && onHint(p.id)}
                  onFocus={() => onHint(p.id)}
                  className={cn(
                    "block py-[0.07em] text-[min(4vw,8.2vh)] font-semibold leading-[1.02] tracking-[-0.045em] transition-opacity duration-500",
                    p !== on && "opacity-70",
                  )}
                >
                  {plain(p.name)}
                </a>
              </li>
            ))}
          </ul>
          <Told by={on.id}>
            <p className="max-w-[24em]">
              <span className="text-[1.6em] font-semibold tracking-tight text-ink">{on.number}</span> {on.means}
            </p>
          </Told>
          </div>
        </div>
      );
    }
    case "story": {
      const chapter = CHAPTERS.find((c) => c.id === hint);
      return (
        <>
          <Title>I like the unglamorous half of the job.</Title>
          <div className="min-[900px]:min-h-[168px]">
            <Told by={hint}>
              {chapter ? <><Strong>{chapter.name}</Strong><p>{chapter.text}</p></> : wide ? (
                <p>{STORY[0].split(". ")[0]}. Start at the bottom of the ribbon, in 2017.</p>
              ) : (
                <p>{STORY[0]}</p>
              )}
            </Told>
          </div>
          <Body>
            <p className="font-semibold text-ink">&ldquo;{QUOTE}&rdquo;</p>
            <p><Strong href="#contact">{TRUE_THINGS[3]}</Strong></p>
          </Body>
        </>
      );
    }
    case "contact":
      return (
        <>
          <Title big>Hi, I’m Vinette.</Title>
          <Body>
            <div className="[text-wrap:balance]"><Strong>The best products come from teams that travel well together.</Strong></div>
            <p>I&rsquo;m looking for my next product role. If AI that pays for itself belongs on your roadmap, my inbox is open.</p>
          </Body>
          <Links />
        </>
      );
    default:
      return (
        <div className="min-[900px]:flex min-[900px]:h-full min-[900px]:flex-col min-[900px]:justify-between">
          <Title huge>I turn messy problems into products people actually use.</Title>
          <div className="min-[900px]:flex min-[900px]:items-end min-[900px]:justify-between min-[900px]:gap-10 min-[900px]:pb-7 short:pb-3">
            <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-0 min-[900px]:text-[17px] short:text-[15px]">
              I&rsquo;m a product manager at CallHub in Bengaluru. These {hours(DOTS.length)} dots are every hour
              I&rsquo;ve worked since July 2017, give or take. See what they became:
            </p>
            <ul className="mt-4 flex flex-wrap justify-between gap-x-2.5 min-[900px]:mt-0 min-[900px]:flex-nowrap min-[900px]:gap-x-[2.2vw]">
              {DOORS.map(([id, text]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && onHint(id)}
                    onPointerLeave={() => onHint(null)}
                    onFocus={() => onHint(id)}
                    onBlur={() => onHint(null)}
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
}

export function Panel(props: Props) {
  const { view, wide } = props;
  if (view.page === "everything") return <div className="px-5 pt-6 min-[900px]:px-10"><Everything onHint={props.onHint} /></div>;
  if (wide && (["", "work", "experience"].includes(view.page))) return <div className={view.page === "experience" ? "pt-4" : "h-full"}>{content(props)}</div>;
  // Centred on a wide screen, and still scrollable when it's taller than the space.
  return <div className="flex min-h-full flex-col px-5 pb-8 pt-4 min-[900px]:px-0 min-[900px]:pb-8 min-[900px]:pt-2"><div className="min-[900px]:my-auto">{content(props)}</div></div>;
}
