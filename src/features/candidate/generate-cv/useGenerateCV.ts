import useCandidate from "@/src/features/candidate/useCandidate";

import type { CvData } from "./types";
import { formatMonthYear, toAbsoluteUrl, toLines } from "@/src/lib/utils";
import useUser from "../../users/useUser";
import { authClient } from "@/src/lib/auth-client";

export default function useGenerateCV() {
  const { current } = useCandidate();
  const { user: account } = useUser();
  const { data: session } = authClient.useSession();
  const image = session?.user?.image;
  const experiences = current?.workExperiences ?? [];
  const educations = current?.educations ?? [];
  const skills = current?.skills ?? [];
  const languages = current?.languages ?? [];
  const achievements = current?.achievements ?? [];
  const references = current?.references ?? [];

  const isReady =
    !!current && (experiences.length > 0 || educations.length > 0);

  const build = (): CvData | null => {
    if (!current) return null;

    return {
      profile: toAbsoluteUrl(image),
      fullName: `${account?.name ?? session?.user?.name ?? ""}`.trim(),
      title: experiences[0]?.jobTitle,
      email: account?.email ?? session?.user?.email ?? "",
      phone: current.contactNumber ?? "",
      location: current.address ?? "",
      summary: current.description ?? "",

      experience: experiences.map((e) => ({
        company: e.companyName,
        position: e.jobTitle,
        startDate: formatMonthYear(e.startDate) ?? "",
        endDate: formatMonthYear(e.endDate),
        jobResponsibility: toLines(e.jobResponsibility),
      })),

      education: educations.map((e) => ({
        school: e.institution,
        degree: e.educationLevelName,
        startDate: formatMonthYear(e.startDate) ?? "",
        endDate: formatMonthYear(e.endDate),
        major: e.majorName,
      })),

      skills: skills.map((s) => s.skillName),

      languages: languages.map((l) => ({
        name: l.languageName,
        level: l.languageLevelName,
      })),

      achievements: achievements.map((a) => ({
        title: a.title,
        date: formatMonthYear(a.achievementDate),
        description: a.description ?? undefined,
      })),

      references: references.map((r) => ({
        name: r.fullName,
        position: r.position,
        company: r.companyName,
        email: r.email,
        phone: r.phoneNumber,
      })),
    };
  };

  return { build, isReady };
}
