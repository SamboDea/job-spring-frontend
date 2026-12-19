import type {
  WorkExperience as WorkExperienceDto,
  WorkExperiencePayload,
} from "./types";

export const JOB_LEVELS = [
  {
    jobLevelId: 1,
    name: "Entry Level",
    createdBy: "bunpanin",
    createdDate: "2026-12-15",
    status: true,
  },
  {
    jobLevelId: 2,
    name: "Mid Level",
    createdBy: "bunpanin",
    createdDate: "2026-12-18",
    status: true,
  },
  {
    jobLevelId: 3,
    name: "Senior Level",
    createdBy: "bunpanin",
    createdDate: "2026-12-18",
    status: true,
  },
] as const;

export const levelLabel = (id?: number | null): string | null =>
  JOB_LEVELS.find((l) => l.jobLevelId === id)?.name ?? null;

export const levelId = (label?: string | null): number | null =>
  JOB_LEVELS.find((l) => l.name === label)?.jobLevelId ?? null;

export type WorkExperienceItem = {
  workExperienceId: number | null;
  id: string;
  jobTitle: string;
  jobLevel: string | null;
  companyName: string;
  country: string | null;
  city: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  jobResponsibility: string;
};

export const createEmpty = (): WorkExperienceItem => ({
  workExperienceId: null,
  id: crypto.randomUUID(),
  jobTitle: "",
  jobLevel: null,
  companyName: "",
  country: null,
  city: null,
  startDate: null,
  endDate: null,
  isCurrent: false,
  jobResponsibility: "",
});

export const toItem = (e: WorkExperienceDto): WorkExperienceItem => ({
  workExperienceId: e.workExperienceId ?? null,
  id: String(e.workExperienceId),
  jobTitle: e.jobTitle ?? "",
  jobLevel: e.jobLevelName ?? levelLabel(e.jobLevelId),
  companyName: e.companyName ?? "",
  country: e.country ?? null,
  city: e.city ?? null,
  startDate: e.startDate?.slice(0, 10) ?? null,
  endDate: e.endDate?.slice(0, 10) ?? null,
  isCurrent: e.isCurrent ?? false,
  jobResponsibility: e.jobResponsibility ?? "",
});

export const toPayload = (
  item: WorkExperienceItem,
  candidateId: number,
  createdBy = String(candidateId),
): WorkExperiencePayload => ({
  candidateId,
  jobTitle: item.jobTitle,
  jobLevelId: levelId(item.jobLevel),
  companyName: item.companyName,
  city: item.city,
  country: item.country,
  startDate: item.startDate ?? "",
  endDate: item.isCurrent ? null : item.endDate,
  isCurrent: item.isCurrent,
  jobResponsibility: item.jobResponsibility || null,
  createdBy,
});
