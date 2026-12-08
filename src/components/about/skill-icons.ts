import type { IconType } from "react-icons";
import { FaAws } from "react-icons/fa";
import { HiOutlineCodeBracket } from "react-icons/hi2";
import {
  SiFirebase,
  SiGit,
  SiGithubactions,
  SiLinux,
  SiMysql,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiSupabase,
  SiTerraform,
  SiTypescript,
} from "react-icons/si";

// SKILL ICONS
// The logo shown beside each skill in the about section, by the skill's name in `src/lib/site.ts`. Most come from the
// Simple Icons set. That set has no AWS logo, so AWS comes from Font Awesome, and a skill with no logo in either set,
// such as Playwright, gets a plain code icon.

const LOGOS: Record<string, IconType> = {
  React: SiReact,
  "Next.js": SiNextdotjs,
  TypeScript: SiTypescript,
  Git: SiGit,
  Linux: SiLinux,
  Terraform: SiTerraform,
  AWS: FaAws,
  MySQL: SiMysql,
  PostgreSQL: SiPostgresql,
  Supabase: SiSupabase,
  Firebase: SiFirebase,
  "GitHub Actions": SiGithubactions,
};

export function skillIcon(skill: string): IconType {
  return LOGOS[skill] ?? HiOutlineCodeBracket;
}
