import type { LanguagePayload, LanguageResponse } from "./types";

export const LANGUAGE_LEVELS = [
  {
    languageLevelId: 3,
    languageLevelName: "Advanced",
    createdBy: 1,
    createdDate: "2026-12-18",
    isDeleted: false,
  },
  {
    languageLevelId: 2,
    languageLevelName: "Beginner",
    createdBy: 1,
    createdDate: "2026-12-18",
    isDeleted: false,
  },
  {
    languageLevelId: 1,
    languageLevelName: "Intermediate",
    createdBy: 1,
    createdDate: "2026-12-18",
    isDeleted: false,
  },
] as const;

export const languageLevelLabel = (id?: number | null): string | null =>
  LANGUAGE_LEVELS.find((l) => l.languageLevelId === id)?.languageLevelName ?? null;

export const languageLevelId = (label?: string | null): number | null =>
  LANGUAGE_LEVELS.find((l) => l.languageLevelName === label)?.languageLevelId ?? null;

export type LanguageItem = {
  languageId: string | null;
  id: string;
  languageName: string | null;
  languageLevel: string | null;
};

export const createEmpty = (): LanguageItem => ({
  languageId: null,
  id: crypto.randomUUID(),
  languageName: null,
  languageLevel: null,
});

export const toItem = (l: LanguageResponse): LanguageItem => ({
  languageId: l.languageId ?? null,
  id: String(l.languageId),
  languageName: l.languageName ?? null,
  languageLevel: l.languageLevelName ?? languageLevelLabel(l.languageLevelId),
});

export const toPayload = (
  item: LanguageItem,
  candidateId: number,
): LanguagePayload => ({
  candidateId,
  languageName: item.languageName ?? "",
  languageLevelId: languageLevelId(item.languageLevel) ?? 1,
});
