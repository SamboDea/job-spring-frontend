import type { SkillPayload, SkillRes } from "./types";

export type SkillItem = {
  skillId: number | null;
  id: string;
  skillName: string;
};

export const createEmpty = (skillName = ""): SkillItem => ({
  skillId: null,
  id: crypto.randomUUID(),
  skillName,
});

export const toItem = (s: SkillRes): SkillItem => ({
  skillId: s.skillId ?? null,
  id: String(s.skillId),
  skillName: s.skillName ?? "",
});

export const toPayload = (
  item: SkillItem,
  candidateId: number
): SkillPayload => ({
  skillName: item.skillName,
  createdBy: candidateId,
});

