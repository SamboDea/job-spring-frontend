export interface DraftWorkExperience {
  jobTitle: string;
  companyName: string;
  country: string | null;
  city: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  jobResponsibility: string | null;
}

export interface DraftEducation {
  institution: string;
  educationLevel: string; // raw text from the CV, e.g. "Bachelor's Degree"
  majorName: string;
  country: string;
  city: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}

export interface DraftSkill {
  skillName: string;
}

export interface DraftLanguage {
  languageName: string;
  proficiencyLevel: string; // raw text, e.g. "Intermediate"
}

export interface DraftReference {
  fullName: string;
  position: string;
  companyName: string;
  email: string;
  phoneNumber: string;
}

export interface DraftAchievement {
  title: string;
  achievementDate: string;
  description: string;
}

export interface DraftSocialMedia {
  platform: string;
  url: string;
}

export interface DraftPersonalInformation {
  name: string;
  email: string;
  contactNumber: string;
  location: string;
  gender?: string;
  dateOfBirth?: string;
}

export interface CvDraft {
  personalInformation: DraftPersonalInformation | null;
  workExperiences: DraftWorkExperience[];
  educations: DraftEducation[];
  skills: DraftSkill[];
  languages: DraftLanguage[];
  references: DraftReference[];
  achievements: DraftAchievement[];
  socialMedia: DraftSocialMedia[];
}

export type ArraySectionKey = Exclude<keyof CvDraft, "personalInformation">;

export interface CvImportState {
  draft: CvDraft | null;
}
