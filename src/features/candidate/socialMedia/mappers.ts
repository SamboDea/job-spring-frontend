import type { SocialMediaPayload, SocialMediaRes } from "./type";

export type SocialMediaItem = {
  socialMediaId: number | null;
  id: string;
  platform: string | null;
  socialMediaName: string;
  socialMediaLink: string;
};

export const createEmpty = (): SocialMediaItem => ({
  socialMediaId: null,
  id: crypto.randomUUID(),
  platform: null,
  socialMediaName: "",
  socialMediaLink: "",
});

export const toItem = (s: SocialMediaRes): SocialMediaItem => ({
  socialMediaId: s.socialMediaId ?? null,
  id: String(s.socialMediaId),
  platform: null,
  socialMediaName: s.socialMediaName ?? "",
  socialMediaLink: s.socialMediaLink ?? "",
});

export const toPayload = (
  item: SocialMediaItem,
  candidateId: number
): SocialMediaPayload => ({
  candidateId,
  socialMediaName: item.socialMediaName,
  socialMediaLink: item.socialMediaLink,
});

