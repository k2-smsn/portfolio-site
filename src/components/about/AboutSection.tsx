import type { IconType } from "react-icons";
import { HiOutlineDocumentText, HiOutlineEnvelope } from "react-icons/hi2";
import { SiGithub } from "react-icons/si";
import { site } from "@/lib/site";
import { skillIcon } from "./skill-icons";

// The about section, straight on the page with no panel: on the left the owner's about paragraph and the ways to get
// in touch as icon buttons, and on the right the skills, each with its logo. On a narrow screen the skills go below
// the text. Its text comes from `src/lib/site.ts`. The text carries a soft glow of the background colour, so
// lines of the web passing behind it do not cut the letters.
export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto w-[min(64rem,calc(100vw-2rem))] pt-16 pb-4">
      <h2 id="about-title" className="halo mb-8 text-4xl font-semibold tracking-tight">
        About
      </h2>
      <div className="grid gap-12 md:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-10">
          <Story />
          <Contact />
        </div>
        <Skills />
      </div>
    </section>
  );
}

const SUBHEADING = "halo mb-4 text-xs font-semibold tracking-[0.18em] text-smoke/60 uppercase";

function Story() {
  return <p className="halo text-lg leading-relaxed text-smoke/85">{site.about}</p>;
}

function Skills() {
  return (
    <div>
      <h3 className={SUBHEADING}>Skills</h3>
      <ul className="grid grid-cols-2 gap-2.5">
        {site.skills.map((skill) => (
          <Skill key={skill} name={skill} Icon={skillIcon(skill)} />
        ))}
      </ul>
    </div>
  );
}

function Skill({ name, Icon }: { name: string; Icon: IconType }) {
  return (
    <li className="flex items-center gap-3 rounded-lg bg-slate-blue-deep/70 px-3.5 py-2.5 text-base text-smoke/90">
      <Icon aria-hidden="true" className="size-6 shrink-0 text-smoke/80" />
      {name}
    </li>
  );
}

// Each way in is an icon button with its name for screen readers and as a tooltip. The email address also shows as
// text, so it can be copied by a reader with no mail app set up.
function Contact() {
  return (
    <div>
      <h3 className={SUBHEADING}>Contact</h3>
      <div className="flex flex-wrap items-center gap-3">
        <IconLink href={`mailto:${site.email}`} label={`Email ${site.email}`} Icon={HiOutlineEnvelope} />
        <IconLink href={site.githubUrl} label="GitHub" Icon={SiGithub} newTab />
        <IconLink href={site.resumePath} label="Résumé" Icon={HiOutlineDocumentText} newTab />
        <span className="halo ml-1 text-base text-smoke/75 select-all">{site.email}</span>
      </div>
    </div>
  );
}

function IconLink({ href, label, Icon, newTab = false }: { href: string; label: string; Icon: IconType; newTab?: boolean }) {
  return (
    <a
      href={href}
      title={label}
      aria-label={newTab ? `${label} (opens in a new tab)` : label}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex size-12 items-center justify-center rounded-full border border-smoke/30 bg-slate-blue/80 text-smoke/80 transition-colors hover:border-smoke/60 hover:text-smoke focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-smoke"
    >
      <Icon aria-hidden="true" className="size-6" />
    </a>
  );
}
