import type { AchievementPayload, AchievementRes } from "./types";

export type AchievementItem = {
  achievementId: number | null;
  id: string;
  title: string;
  achievementDate: string | null;
  description: string;
};

export const createEmpty = (): AchievementItem => ({
  achievementId: null,
  id: crypto.randomUUID(),
  title: "",
  achievementDate: null,
  description: "",
});

export const toItem = (a: AchievementRes): AchievementItem => ({
  achievementId: a.achievementId ?? null,
  id: String(a.achievementId),
  title: a.title ?? "",
  achievementDate: a.achievementDate?.slice(0, 10) ?? null,
  description: a.description ?? "",
});

export const toPayload = (
  item: AchievementItem,
  candidateId: number,
  createdBy = String(candidateId)
): AchievementPayload => ({
  candidateId,
  title: item.title,
  achievementDate: item.achievementDate,
  description: item.description || null,
  createdBy,
});

