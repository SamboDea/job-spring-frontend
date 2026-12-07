import type {
  CvDraft,
  DraftWorkExperience,
  DraftEducation,
  DraftSkill,
  DraftLanguage,
  DraftReference,
  DraftAchievement,
  DraftSocialMedia,
  DraftPersonalInformation,
} from "./type";

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

const clean = (v?: string | null) => v?.trim() ?? "";
const isPresent = (v?: string | null) => /present|current|now/i.test(v ?? "");

// "Sep 2026" -> "2026-09-01" (parsed by hand, no timezone shift)
export const toDate = (v?: string | null): string | null => {
  if (!v) return null;
  const s = v.trim().toLowerCase();
  if (isPresent(s)) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const m = s.match(/([a-z]{3})[a-z]*\.?\s+(\d{4})/);
  if (m) {
    const mi = MONTHS.indexOf(m[1]);
    if (mi >= 0) return `${m[2]}-${String(mi + 1).padStart(2, "0")}-01`;
  }
  const y = s.match(/^(\d{4})$/);
  if (y) return `${y[1]}-01-01`;
  return null;
};

// Matches CV text to one of your dropdown options:
// "Master's Degree" -> "Master", "Intermediate" -> "Intermediate (B1)"
const simplify = (s: string) =>
  s
    .toLowerCase()
    .replace(/['’]s?\b/g, "")
    .replace(/\bdegree\b/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const matchOption = (
  options: string[],
  value?: string | null,
): string | undefined => {
  const v = simplify(value ?? "");
  if (v.length < 3) return undefined;
  return (
    options.find((o) => simplify(o) === v) ??
    options.find((o) => {
      const s = simplify(o);
      return s.length >= 3 && (s.includes(v) || v.includes(s));
    })
  );
};

const escapeHtml = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toHtml = (text?: string | null) => {
  if (!text?.trim()) return null;
  if (text.includes("<")) return text;
  const lines = text
    .split(/\n|•/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return `<p>${escapeHtml(lines[0] ?? text)}</p>`;
  return `<ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`;
};

export const normalizeWorkExperiences = (
  raw: any[] = [],
): DraftWorkExperience[] => {
  // The AI sometimes copies the same paragraph into every job: drop repeated text.
  const counts = new Map<string, number>();
  raw.forEach((w) => {
    const k = clean(w.jobResponsibility);
    if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
  });

  return raw.map((w) => {
    const isCurrent = !!w.isCurrent || isPresent(w.endDate);
    const resp = clean(w.jobResponsibility);
    const repeated = resp && (counts.get(resp) ?? 0) > 1;
    return {
      jobTitle: clean(w.jobTitle),
      companyName: clean(w.companyName),
      country: null,
      city: null,
      startDate: toDate(w.startDate) ?? "",
      endDate: isCurrent ? null : toDate(w.endDate),
      isCurrent,
      jobResponsibility: repeated ? null : toHtml(resp),
    };
  });
};

export const normalizeEducations = (raw: any[] = []): DraftEducation[] =>
  raw.map((e) => {
    const isCurrent = !!e.isCurrent || isPresent(e.endDate);
    return {
      institution: clean(e.institution),
      educationLevel: clean(e.degree ?? e.educationLevel),
      majorName: clean(e.major ?? e.majorName),
      country: "",
      city: "",
      startDate: toDate(e.startDate) ?? "",
      endDate: isCurrent ? null : toDate(e.endDate),
      isCurrent,
    };
  });

export const normalizeSkills = (raw: any[] = []): DraftSkill[] => {
  const seen = new Set<string>();
  return raw
    .map((s) => (typeof s === "string" ? s : (s?.skillName ?? s?.name ?? "")))
    .map((s: string) =>
      s
        .trim()
        .replace(/[-·]+$/, "")
        .trim(),
    )
    .filter((s: string) => {
      const k = s.toLowerCase();
      if (s.length < 2 || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((skillName: string) => ({ skillName }));
};

export const normalizeLanguages = (raw: any[] = []): DraftLanguage[] =>
  raw
    .map((l) => ({
      languageName: clean(l.language_name ?? l.languageName),
      proficiencyLevel: clean(l.proficiency_level ?? l.proficiencyLevel),
    }))
    .filter((l) => l.languageName);

export const normalizeReferences = (raw: any[] = []): DraftReference[] =>
  raw
    .map((r) => ({
      fullName: clean(r.name ?? r.fullName),
      position: clean(r.jobTitle ?? r.position),
      companyName: clean(r.companyName),
      email: clean(r.email),
      phoneNumber: clean(r.phoneNumber),
    }))
    .filter((r) => r.fullName);

export const normalizeAchievements = (raw: any[] = []): DraftAchievement[] =>
  raw
    .map((a) => ({
      title: clean(a.title ?? a.name),
      achievementDate: toDate(a.achievementDate ?? a.date) ?? "",
      description: clean(a.description),
    }))
    .filter((a) => a.title);

export const normalizeSocialMedia = (raw: any[] = []): DraftSocialMedia[] =>
  raw
    .map((s) => ({ platform: clean(s.platform), url: clean(s.url) }))
    .filter((s) => s.url);

export const normalizePersonal = (p: any): DraftPersonalInformation | null => {
  if (!p) return null;
  return {
    name: clean(p.full_name ?? p.fullName),
    email: clean(p.email),
    contactNumber: clean(p.phone_number ?? p.phoneNumber),
    location: clean(p.location),
    gender: p.gender || undefined,
    dateOfBirth: toDate(p.dob ?? p.dateOfBirth) ?? undefined,
  };
};

// Accepts the whole response, the `data` object, or only `aiData`.
export const normalizeExtracted = (raw: any): CvDraft => {
  const ai = raw?.data?.aiData ?? raw?.aiData ?? raw;
  return {
    personalInformation: normalizePersonal(ai?.personalInformation),
    workExperiences: normalizeWorkExperiences(ai?.workExperiences),
    educations: normalizeEducations(ai?.educations),
    skills: normalizeSkills(ai?.skills),
    languages: normalizeLanguages(ai?.languages),
    references: normalizeReferences(ai?.references),
    achievements: normalizeAchievements(ai?.achievements),
    socialMedia: normalizeSocialMedia(ai?.socialMedia),
  };
};
