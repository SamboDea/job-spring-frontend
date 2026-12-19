export interface SocialMediaRes {
  socialMediaId: number;
  candidateId: number;
  socialMediaName: string;
  socialMediaLink: string;
  createdDate: string;
}

export interface SocialMediaPayload {
  candidateId: number;
  socialMediaName: string;
  socialMediaLink: string;
}
