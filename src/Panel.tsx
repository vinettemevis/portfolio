import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { DOTS, EMAIL, JOBS, LINKEDIN, PROJECTS, QUOTE, RESUME, SKILLS, STORY, TRUE_THINGS, jobSkills, plain, type Job } from "@/data";
import type { View } from "@/views";
import { EASE, cn } from "@/lib/utils";

let arrived = false; // the first page shouldn't grab focus

/** The page heading. Takes focus on a page change, so screen readers announce it. */
function Title({ children, big, small, huge, split = 0, accent = 99 }: { children: string; big?: boolean; small?: boolean; huge?: boolean; split?: number; accent?: number }) {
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
        split > 0 && "flex justify-between [word-spacing:0]",
        split > 0 ? "text-[clamp(34px,4.1vw,72px)] leading-none" : huge ? "text-[clamp(36px,min(7.2vw,12vh),150px)] leading-[0.94] short:text-[min(7vw,10.5vh)]" : small ? "text-[clamp(30px,3vw,54px)] leading-none" : big ? "text-[clamp(36px,5.3vw,96px)] leading-[0.94]" : "text-[clamp(34px,4.4vw,76px)] leading-[0.96]",
      )}
    >
      {[words.slice(0, split), words.slice(split)].map((part, side) => (
        <span key={side} aria-hidden>
          {part.map((word, n) => {
            const i = n + side * split;
            return (
              <span key={i} className={cn("inline-block [clip-path:inset(-0.05em_-0.1em_-0.16em)]", i >= accent && "text-[#D42C05]")}>
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.05 + i * 0.035, ease: EASE }}
                >
                  {word}
                </motion.span>
                {n < part.length - 1 && "\u00a0"}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

const Body = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-6 min-[900px]:text-[17px] short:mt-3 short:space-y-2.5 short:text-[15px]">{children}</div>
);

const Key = ({ children }: { children: ReactNode }) => <p className="text-[15px]">{children}</p>;

/** Three ways into the same dots. Pointing at one tries it on. */
const DOORS = [["skills", "Eight skills"], ["experience", "Five jobs"], ["work", "Six projects"]];

const Strong = ({ children, href }: { children: ReactNode; href?: string }) => {
  const Tag = href ? "a" : "p";
  return (
    <Tag href={href} className={cn("font-semibold text-ink", href && "underline decoration-ink/40 underline-offset-4 hover:decoration-ink")}>
      {children}
    </Tag>
  );
};

type Hint = (id: string | null) => void;
type Link = { href: string; text: string };

const Chips = ({ title, links, onHint }: { title: string; links: Link[]; onHint?: Hint }) =>
  links.length > 0 && (
    <div>
      <Strong>{title}</Strong>
      <ul className="mt-1 flex flex-wrap gap-x-5">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="inline-block py-1.5 short:py-1 font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
              onPointerEnter={(e) => e.pointerType === "mouse" && onHint?.(l.href.split("/")[1])}
              onPointerLeave={() => onHint?.(null)}
              onFocus={() => onHint?.(l.href.split("/")[1])}
              onBlur={() => onHint?.(null)}
            >
              {l.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

const skillLinks = (ids: string[]) => ids.map((id) => ({ href: `#skills/${id}`, text: plain(SKILLS.find((s) => s.id === id)!.name) }));
const jobLinks = [...JOBS].reverse().map((j) => ({ href: `#experience/${j.id}`, text: j.org }));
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

function Experience({ job }: { job: Job }) {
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
        {job.points.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {job.id === "callhub" && <Chips title="What I shipped" links={projectLinks()} />}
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
      <div className="mt-6 min-[900px]:mt-[3.5vh] short:mt-3 min-[900px]:grid min-[900px]:grid-cols-[1.25fr_1fr_1fr_1fr] min-[900px]:gap-10">
        <Title small>{plain(p.name)}</Title>
        {[["The problem", p.problem], ["What I did", p.did], ["What changed", p.result]].map(([k, v], i) => (
          <div key={k} className="mt-5 space-y-1 text-[16px] leading-relaxed text-ink-soft min-[900px]:mt-0 short:text-[15px] short:leading-normal">
            <Strong>{k}</Strong>
            <p>{v}</p>
            {i === 2 && <div className="pt-3"><Chips title="Skills behind it" links={skillLinks(p.skills)} /></div>}
          </div>
        ))}
      </div>
    </>
  );
}

const Links = () => (
  <ul className="mt-6 flex flex-wrap gap-2">
    <li><a href={`mailto:${EMAIL}`} className="chip chip-solid">{EMAIL}</a></li>
    <li><a href={LINKEDIN} target="_blank" rel="noreferrer noopener" className="chip">LinkedIn</a></li>
    <li><a href={RESUME} download className="chip">Resume</a></li>
  </ul>
);

/** The whole site as plain reading, for anyone who would rather scroll. */
function Everything() {
  const part = "mt-20 grid gap-6 min-[900px]:grid-cols-[1fr_2fr]";
  const h2 = "text-[clamp(28px,3vw,44px)] font-semibold leading-none tracking-[-0.04em]";
  return (
    <div className="mx-auto max-w-[1100px] pb-16">
      <Title big>Everything, top to bottom.</Title>
      <section className={part}>
        <h2 className={h2}>Story</h2>
        <div className="max-w-[62ch] space-y-5 text-[17px] leading-relaxed text-ink-soft">
          {STORY.map((p) => <p key={p}>{p}</p>)}
          <ul className="space-y-1 pt-2">{TRUE_THINGS.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </section>
      <section className={part}>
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
      <section className={part}>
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
      <section className={part}>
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
      <section className={part}>
        <h2 className={h2}>Contact</h2>
        <div className="-mt-6"><Links /></div>
      </section>
    </div>
  );
}

type Props = { view: View; hint: string | null; onHint: Hint; wide: boolean };

function content({ view: { page, item }, hint, onHint, wide }: Props) {
  const skill = SKILLS.find((s) => s.id === hint);
  const job = JOBS.find((j) => j.id === hint);
  if (page === "skills" && item) return <Skill id={item} />;
  if (page === "experience" && item) return <Experience job={JOBS.find((j) => j.id === item)!} />;
  if (page === "work" && item) return <Project id={item} />;
  switch (page) {
    case "skills": {
      const words = (
        <Body>
          <p className="min-[900px]:min-h-[3.3em] short:min-h-0">
            {skill ? skill.line : job ? `What ${job.org} taught me: ${jobSkills(job.id).map((s) => plain(s.name)).join(", ")}.` : "A petal for each skill and a dot for each hour. Open one."}
          </p>
          <Chips title="Where they came from" links={jobLinks} onHint={onHint} />
        </Body>
      );
      if (!wide) return <><Title>Eight things I get hired for.</Title>{words}</>;
      return (
        <>
          <div className="absolute inset-x-0 top-[calc(50vh-58px)] -translate-y-1/2"><Title split={2}>Eight things I get hired for.</Title></div>
          <div className="absolute bottom-3 left-0 w-[min(25vw,330px)] short:[&_div>p:first-child]:hidden">{words}</div>
        </>
      );
    }
    case "experience":
      return (
        <div className="min-[900px]:grid min-[900px]:grid-cols-2 min-[900px]:gap-12 min-[1200px]:grid-cols-[1.5fr_1fr]">
          <Title big accent={4}>Seven years breaking software, two building it.</Title>
          <Body>
            <p className="min-[900px]:min-h-[3.3em] short:min-h-0">
              {job ? `${job.role}. ${job.what}.` : skill ? skill.line : "One ribbon, a column for every week since July 2017. It turns red where I moved into product."}
            </p>
            <Chips title="Find a skill in it" links={skillLinks(SKILLS.map((s) => s.id))} onHint={onHint} />
          </Body>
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
        <div className="flex h-full flex-col justify-between pb-4 pt-5">
          <Title small>Six things I shipped at CallHub.</Title>
          <ul className="w-max">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a
                  href={`#work/${p.id}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && onHint(p.id)}
                  onFocus={() => onHint(p.id)}
                  className={cn(
                    "block py-[0.07em] text-[min(4vw,8.2vh)] font-semibold leading-[1.02] tracking-[-0.045em] transition-[opacity,transform] duration-300",
                    p === on ? "translate-x-3" : "opacity-60",
                  )}
                >
                  {plain(p.name)}
                </a>
              </li>
            ))}
          </ul>
          <p className="max-w-[46ch] pb-4 text-[17px] leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">{on.number}</span> {on.means}
          </p>
        </div>
      );
    }
    case "story":
      return (
        <>
          <Title>I like the unglamorous half of the job.</Title>
          <Body>
            <p>{STORY[0]}</p>
            <p className="font-semibold text-ink">&ldquo;{QUOTE}&rdquo;</p>
            <p>The same ribbon, taken the long way round: 2017 at the bottom, this week at the top.</p>
          </Body>
        </>
      );
    case "contact":
      return (
        <>
          <Title>The best products come from teams that travel well together.</Title>
          <Body>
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
            <ul className="mt-4 flex gap-x-5 min-[900px]:mt-0 min-[900px]:gap-x-9">
              {DOORS.map(([id, text]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onPointerEnter={(e) => e.pointerType === "mouse" && onHint(id)}
                    onPointerLeave={() => onHint(null)}
                    onFocus={() => onHint(id)}
                    onBlur={() => onHint(null)}
                    className={cn(
                      "block whitespace-nowrap py-2 text-[17px] font-semibold tracking-tight underline decoration-2 underline-offset-[6px] transition-colors duration-300 min-[900px]:text-[clamp(20px,2vw,32px)]",
                      hint === id ? "decoration-ink" : "decoration-ink/25",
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
  if (view.page === "everything") return <div className="px-5 pt-6 min-[900px]:px-10"><Everything /></div>;
  if (wide && (["", "work", "experience"].includes(view.page) || (view.page === "skills" && !view.item))) return <div className={view.page === "experience" ? "pt-4" : "h-full"}>{content(props)}</div>;
  // Centred on a wide screen, and still scrollable when it's taller than the space.
  return <div className="flex min-h-full flex-col px-5 pb-8 pt-4 min-[900px]:px-0 min-[900px]:pb-8 min-[900px]:pt-2"><div className="min-[900px]:my-auto">{content(props)}</div></div>;
}
