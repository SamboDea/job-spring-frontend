import type { ReferencePayload, ReferenceResponse } from "./types";

export type ReferenceItem = {
  referenceId: number | null;
  id: string;
  fullName: string;
  position: string;
  phoneNumber: string;
  email: string;
  companyName: string;
};

export const createEmpty = (): ReferenceItem => ({
  referenceId: null,
  id: crypto.randomUUID(),
  fullName: "",
  position: "",
  phoneNumber: "",
  email: "",
  companyName: "",
});

export const toItem = (r: ReferenceResponse): ReferenceItem => ({
  referenceId: r.referenceId ?? null,
  id: String(r.referenceId),
  fullName: r.fullName ?? "",
  position: r.position ?? "",
  phoneNumber: r.phoneNumber ?? "",
  email: r.email ?? "",
  companyName: r.companyName ?? "",
});

export const toPayload = (
  item: ReferenceItem,
  candidateId: number,
  createdBy = String(candidateId)
): ReferencePayload => ({
  candidateId,
  fullName: item.fullName,
  position: item.position,
  phoneNumber: item.phoneNumber,
  email: item.email,
  companyName: item.companyName,
  createdBy,
});

