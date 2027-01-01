import { Contact } from "@/pages/Contact";
import { Everything } from "@/pages/Everything";
import { Experience } from "@/pages/Experience";
import { Home } from "@/pages/Home";
import { Job } from "@/pages/Job";
import { Project } from "@/pages/Project";
import { Skill } from "@/pages/Skill";
import { Skills } from "@/pages/Skills";
import { Story } from "@/pages/Story";
import { Work } from "@/pages/Work";
import type { PageProps } from "@/pages/types";

const PAGES: Record<string, (props: PageProps) => JSX.Element> = {
  "": Home,
  skills: Skills,
  experience: Experience,
  work: Work,
  story: Story,
  contact: Contact,
  everything: Everything,
};
const ITEM_PAGES: Record<string, (props: PageProps) => JSX.Element> = { skills: Skill, experience: Job, work: Project };

type Props = PageProps & { page: string; fullWidth: boolean };

/** Picks the page to show and puts it in the right place. */
export function Page({ page, fullWidth, ...props }: Props) {
  const Content = (props.item ? ITEM_PAGES : PAGES)[page];
  const content = <Content {...props} />;

  if (page === "everything") return <div className="px-5 pt-6 min-[900px]:px-10">{content}</div>;
  if (fullWidth) return <div className={page === "experience" ? "pt-4" : "h-full"}>{content}</div>;
  return (
    <div className="flex min-h-full flex-col px-5 pb-8 pt-4 min-[900px]:px-0 min-[900px]:pb-8 min-[900px]:pt-2">
      <div className="min-[900px]:my-auto">{content}</div>
    </div>
  );
}
