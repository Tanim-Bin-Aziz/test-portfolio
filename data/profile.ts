import type { IconType } from "react-icons";
import {
  FaBrain,
  FaChartLine,
  FaCube,
  FaDroplet,
  FaEnvelope,
  FaFacebook,
  FaImage,
  FaLinkedin,
  FaLaptopCode,
  FaLocationDot,
  FaMicrosoft,
  FaPencil,
  FaPenNib,
  FaPenRuler,
  FaPersonDress,
  FaPhone,
  FaPinterest,
  FaScissors,
  FaShirt,
  FaStar,
  FaSwatchbook,
  FaWhatsapp,
} from "react-icons/fa6";

/* ---------------------------------------------------------
   Icon registry — DB stores icon names as strings,
   the view/editor maps them back to components.
--------------------------------------------------------- */
export const PROFILE_ICONS: Record<string, IconType> = {
  FaBrain,
  FaChartLine,
  FaCube,
  FaDroplet,
  FaEnvelope,
  FaFacebook,
  FaImage,
  FaLinkedin,
  FaLaptopCode,
  FaLocationDot,
  FaMicrosoft,
  FaPencil,
  FaPenNib,
  FaPenRuler,
  FaPersonDress,
  FaPhone,
  FaPinterest,
  FaScissors,
  FaShirt,
  FaStar,
  FaSwatchbook,
  FaWhatsapp,
};

export const ICON_OPTIONS = Object.keys(PROFILE_ICONS);

export function resolveIcon(name: string): IconType {
  return PROFILE_ICONS[name] ?? FaStar;
}

export function findIconName(
  name: string,
  extra?: Record<string, IconType>,
): string | null {
  if (!name) return null;
  if (PROFILE_ICONS[name]) return name;
  if (!extra) return null;
  if (extra[name]) return name;

  const lower = name.toLowerCase();
  let lucideMatch: string | null = null;
  let faMatch: string | null = null;
  for (const key of Object.keys(extra)) {
    const keyLower = key.toLowerCase();
    if (keyLower === lower) return key;
    if (keyLower.endsWith(lower)) {
      if (key.startsWith("Lu")) {
        if (!lucideMatch || key.length < lucideMatch.length) {
          lucideMatch = key;
        }
      } else if (key.startsWith("Fa")) {
        if (!faMatch || key.length < faMatch.length) {
          faMatch = key;
        }
      }
    }
  }
  return lucideMatch ?? faMatch;
}

export function resolveIconName(
  name: string,
  extra?: Record<string, IconType>,
): IconType {
  const found = findIconName(name, extra);
  if (!found) return FaStar;
  return (extra && extra[found]) ?? PROFILE_ICONS[found] ?? FaStar;
}

/* ---------------------------------------------------------
   Types
--------------------------------------------------------- */
export interface ProfileSkillItem {
  name: string;
  icon: string;
  iconImage?: string;
}

export interface ProfileToolItem {
  name: string;
  icon: string;
  iconImage?: string;
}

export interface ProfileSkillCategory {
  label: string;
  icon: string;
  color: string;
  iconImage?: string;
  items: ProfileSkillItem[];
}

export interface ProfileExperience {
  title: string;
  company: string;
  dept: string;
  type: string;
  period: string;
  bullets: string[];
}

export interface ProfileAward {
  title: string;
  desc: string;
}

export interface ProfileEducation {
  degree: string;
  institution: string;
  detail: string;
  grade: string;
  current: boolean;
}

export interface ProfileReference {
  name: string;
  role: string;
  company: string;
  email: string;
  phones: string[];
}

export interface ProfileStat {
  value: string;
  label: string;
  sub: string;
}

export interface ProfileLanguage {
  name: string;
  pct: number;
  level: string;
  color: string;
}

export interface ProfileContact {
  icon: string;
  label: string;
  value: string;
  href?: string;
}

export interface ProfileSocial {
  label: string;
  href: string;
  icon: string;
  external: boolean;
}

export interface ProfileData {
  avatar: string;
  /** Public URL of the uploaded CV PDF; the viewer on /profile is hidden without it. */
  cvUrl?: string;
  name: string;
  title: string;
  status: string;
  about: string[];
  skillCategories: ProfileSkillCategory[];
  softwareTools: ProfileToolItem[];
  softSkills: { strengths: string[]; passions: string[] };
  experiences: ProfileExperience[];
  awards: ProfileAward[];
  education: ProfileEducation[];
  hobbies: string[];
  references: ProfileReference[];
  stats: ProfileStat[];
  languages: ProfileLanguage[];
  contactEntries: ProfileContact[];
  socialLinks: ProfileSocial[];
  sectionOrder: string[];
  sectionVisibility: Record<string, boolean>;
}

export interface ProfileSectionMeta {
  key: string;
  label: string;
  column: "left" | "right";
}

export const PROFILE_SECTIONS: ProfileSectionMeta[] = [
  { key: "about", label: "About Me", column: "left" },
  { key: "experience", label: "Professional Experience", column: "left" },
  { key: "awards", label: "Awards & Achievements", column: "left" },
  { key: "education", label: "Education", column: "left" },
  { key: "hobbies", label: "Hobbies & Interests", column: "left" },
  { key: "references", label: "References", column: "left" },
  { key: "skills", label: "Skills", column: "right" },
  { key: "softSkills", label: "Strengths & Passions", column: "right" },
  { key: "stats", label: "Stats & Highlights", column: "right" },
  { key: "languages", label: "Languages", column: "right" },
];

export const SECTION_LABELS: Record<string, string> = Object.fromEntries(
  PROFILE_SECTIONS.map((s) => [s.key, s.label]),
);

export const DEFAULT_SECTION_ORDER = PROFILE_SECTIONS.map((s) => s.key);

/* ---------------------------------------------------------
   Default profile data (mirrors the original hardcoded page)
--------------------------------------------------------- */
export const DEFAULT_PROFILE: ProfileData = {
  avatar: "/media/portrait.jpg",
  name: "Bithi Akter",
  title: "Fashion Designer",
  status: "Open for commissions",
  about: [
    "A Dhaka-based fashion designer working across couture, ready-to-wear, and editorial, with an emphasis on considered construction and hand-finished detail.",
  ],
  skillCategories: [],
  softwareTools: [],
  softSkills: { strengths: [], passions: [] },
  experiences: [],
  awards: [],
  education: [],
  hobbies: [],
  references: [],
  stats: [],
  languages: [],
  contactEntries: [
    { icon: "FaEnvelope", label: "Email", value: "hello@bithifarhana.com", href: "mailto:hello@bithifarhana.com" },
    { icon: "FaLocationDot", label: "Location", value: "Dhaka, Bangladesh" },
  ],
  socialLinks: [
    { label: "Pinterest", href: "https://pinterest.com/bithifarhana", icon: "FaPinterest", external: true },
    { label: "LinkedIn", href: "https://linkedin.com/in/bithifarhana", icon: "FaLinkedin", external: true },
  ],
  sectionOrder: DEFAULT_SECTION_ORDER,
  sectionVisibility: Object.fromEntries(
    DEFAULT_SECTION_ORDER.map((key) => [key, true]),
  ),
};
