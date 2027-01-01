import { RelatedLinks, Strong } from "@/components/Text";
import { Title } from "@/components/Title";
import { PROJECTS } from "@/content/projects";
import { SKILLS } from "@/content/skills";
import { oneLine } from "@/lib/utils";
import type { PageProps } from "@/pages/types";

/** One project. Its result is written in dots above the text. */
export function Project({ item }: PageProps) {
  const project = PROJECTS.find(({ id }) => id === item)!;
  const parts = [
    { heading: "The problem", text: project.problem },
    { heading: "What I did", text: project.did },
    { heading: "What changed", text: project.result },
  ];
  const skills = project.skills.map((id) => SKILLS.find((skill) => skill.id === id)!);
  return (
    <>
      <p className="text-[19px] font-semibold leading-snug tracking-tight min-[900px]:text-[clamp(20px,1.9vw,30px)]">
        <span className="sr-only">{project.number} </span>
        {project.means}
      </p>
      <div className="mt-6 min-[900px]:mt-[3.5vh] short:mt-3 min-[900px]:grid min-[900px]:grid-cols-[1.25fr_1fr_1fr_1fr] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-x-10">
        <Title size="small">{oneLine(project.name)}</Title>
        {parts.map(({ heading, text }) => (
          <div key={heading} className="mt-5 space-y-1 text-[16px] leading-relaxed text-ink-soft min-[900px]:row-span-2 min-[900px]:mt-0 min-[900px]:text-[17px] short:text-[15px] short:leading-normal">
            <Strong>{heading}</Strong>
            <p>{text}</p>
          </div>
        ))}
        <div className="mt-5 text-[16px] min-[900px]:col-start-1 min-[900px]:row-start-2 short:mt-3 short:text-[15px]">
          <RelatedLinks title="Skills behind it" page="skills" items={skills} />
        </div>
      </div>
    </>
  );
}
