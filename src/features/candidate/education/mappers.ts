import type { Education as EducationDto, EducationPayload } from "./types";

export const EDUCATION_LEVELS = [
  {
    educationLevelId: 2,
    name: "Associate Degree",
    createdDate: "2026-12-19",
    isDeleted: false,
  },
  {
    educationLevelId: 3,
    name: "Bachelor",
    createdDate: "2026-12-19",
    isDeleted: false,
  },
  {
    educationLevelId: 5,
    name: "Doctorate",
    createdDate: "2026-12-19",
    isDeleted: false,
  },
  {
    educationLevelId: 1,
    name: "High School",
    createdDate: "2026-12-19",
    isDeleted: false,
  },
  {
    educationLevelId: 4,
    name: "Master",
    createdDate: "2026-12-19",
    isDeleted: false,
  },
] as const;

export const educationLevelLabel = (id?: number | null): string | null =>
  EDUCATION_LEVELS.find((l) => l.educationLevelId === id)?.name ?? null;

export const educationLevelId = (label?: string | null): number | null =>
  EDUCATION_LEVELS.find((l) => l.name === label)?.educationLevelId ?? null;

export type EducationItem = {
  educationId: number | null;
  id: string;
  institution: string;
  educationLevel: string | null;
  majorName: string | null;
  country: string | null;
  city: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
};

export const createEmpty = (): EducationItem => ({
  educationId: null,
  id: crypto.randomUUID(),
  institution: "",
  educationLevel: null,
  majorName: null,
  country: null,
  city: null,
  startDate: null,
  endDate: null,
  isCurrent: false,
});

export const toItem = (e: EducationDto): EducationItem => ({
  educationId: e.educationId ?? null,
  id: String(e.educationId),
  institution: e.institution ?? "",
  educationLevel:
    e.educationLevelName ?? educationLevelLabel(e.educationLevelId),
  majorName: e.majorName ?? null,
  country: e.country ?? null,
  city: e.city ?? null,
  startDate: e.startDate?.slice(0, 10) ?? null,
  endDate: e.endDate?.slice(0, 10) ?? null,
  isCurrent: e.isCurrent ?? false,
});

export const toPayload = (
  item: EducationItem,
  candidateId: number,
): EducationPayload => ({
  candidateId,
  institution: item.institution,
  educationLevelId: educationLevelId(item.educationLevel) ?? 1,
  majorName: item.majorName ?? "",
  city: item.city ?? "",
  country: item.country ?? "",
  startDate: item.startDate ?? "",
  endDate: item.isCurrent ? null : item.endDate,
  isCurrent: item.isCurrent,
});
