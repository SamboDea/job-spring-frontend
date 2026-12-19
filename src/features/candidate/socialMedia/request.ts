import axios from "axios";
import { SocialMediaPayload, SocialMediaRes } from "./type";

export const reqGetSocialMedia = () =>
  axios.get<SocialMediaRes[]>("/SocialMedia");

export const reqGetSocialMediaById = (id: number) =>
  axios.get<SocialMediaRes>(`/SocialMedia/candidate/${id}`);

export const reqCreateSocialMediaOne = (payload: SocialMediaPayload) =>
  axios.post<SocialMediaRes>(`/SocialMedia`, payload);

export const reqCreateSocialMediaMultiple = (payload: SocialMediaPayload[]) =>
  axios.post<SocialMediaRes>(`/SocialMedia/multiple`, payload);

export const reqUpdateSocialMedia = (id: number, payload: SocialMediaPayload) =>
  axios.put<SocialMediaRes>(`/SocialMedia/${id}`, payload);

export const reqDeleteSocialMedia = (id: number) =>
  axios.delete<SocialMediaRes>(`/SocialMedia/${id}`);
