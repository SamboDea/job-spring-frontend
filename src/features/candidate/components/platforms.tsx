import type { ReactNode } from "react";
import {
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

export type Platform = {
  name: string;
  icon: ReactNode;
  color: string;
  keywords: string[]; // lowercase; matched against platform, name and link
};

export const PLATFORMS: Platform[] = [
  {
    name: "Facebook",
    icon: <FaFacebook />,
    color: "#1877F2",
    keywords: ["facebook", "fb.com", "fb.me"],
  },
  {
    name: "Twitter",
    icon: <FaXTwitter />,
    color: "#000000",
    keywords: ["twitter", "//x.com", "//www.x.com"],
  },
  {
    name: "LinkedIn",
    icon: <FaLinkedin />,
    color: "#0A66C2",
    keywords: ["linkedin"],
  },
  {
    name: "Instagram",
    icon: <FaInstagram />,
    color: "#E4405F",
    keywords: ["instagram"],
  },
  {
    name: "TikTok",
    icon: <FaTiktok />,
    color: "#000000",
    keywords: ["tiktok"],
  },
  {
    name: "YouTube",
    icon: <FaYoutube />,
    color: "#FF0000",
    keywords: ["youtube", "youtu.be"],
  },
  {
    name: "GitHub",
    icon: <FaGithub />,
    color: "#181717",
    keywords: ["github"],
  },
  { name: "Website", icon: <FaGlobe />, color: "#696CFF", keywords: [] }, // fallback
];

export const PLATFORM_NAMES = PLATFORMS.map((p) => p.name);

const FALLBACK = PLATFORMS[PLATFORMS.length - 1];
const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

export function getPlatform(
  ...candidates: (string | null | undefined)[]
): Platform {
  for (const c of candidates) {
    const text = norm(c);
    if (!text) continue;

    const hit = PLATFORMS.find(
      (p) =>
        norm(p.name) === text || // exact name, e.g. "GitHub"
        p.keywords.some((k) => text.includes(k)), // contains keyword
    );
    if (hit) return hit;
  }
  return FALLBACK;
}
