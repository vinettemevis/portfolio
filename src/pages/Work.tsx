import { Body, HintText } from "@/components/Text";
import { Title } from "@/components/Title";
import { PROJECTS } from "@/content/projects";
import { cn, oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

const HEADING = "Six things I shipped at CallHub.";

/** All projects: a list beside a large picture, or a short intro on a phone. */
export function Work({ hint, onPoint, narrow }: PageProps) {
  if (narrow) {
    return (
      <>
        <Title>{HEADING}</Title>
        <Body>
          <p>Each one started with something people were doing by hand, guessing at, or giving away.</p>
        </Body>
      </>
    );
  }

  const current = PROJECTS.find(({ id }) => id === hint) ?? PROJECTS[0];
  return (
    <div className="flex h-full flex-col pt-5">
      <Title size="small">{HEADING}</Title>
      <div className="my-auto">
        <ul className="w-max">
          {PROJECTS.map((project) => (
            <li key={project.id}>
              <a
                href={`#work/${project.id}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && onPoint(project.id)}
                onFocus={() => onPoint(project.id)}
                className={cn(
                  "block py-[0.07em] text-[min(4vw,8.2vh)] font-semibold leading-[1.02] tracking-[-0.045em] transition-opacity duration-500",
                  project !== current && "opacity-70",
                )}
              >
                {oneLine(project.name)}
              </a>
            </li>
          ))}
        </ul>
        <HintText hint={current.id}>
          <p className="max-w-[24em]">
            <span className="text-[1.6em] font-semibold tracking-tight text-ink">{current.number}</span> {current.means}
          </p>
        </HintText>
      </div>
    </div>
  );
}
