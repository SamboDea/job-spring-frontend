import { AchievementItem } from "./achievement/mappers";
import { EducationItem } from "./education/mappers";
import { LanguageItem } from "./languages/mappers";
import { ReferenceItem } from "./reference/mappers";
import { SkillItem } from "./skills/mappers";
import { SocialMediaItem } from "./socialMedia/mappers";
import { WorkExperienceItem } from "./work-experience/mappers";

export type ProfileFormValues = {
  name: string;
  email: string;
  gender: string | null;
  contactNumber: string;
  dateOfBirth: string | null;
  country: string | null;
  city: string | null;
  industry: string | null;
  address: string;
  description: string;
  workExperiences: WorkExperienceItem[];
  educations: EducationItem[];
  references: ReferenceItem[];
  achievements: AchievementItem[];
  languages: LanguageItem[];
  skills: SkillItem[];
  socialMedias: SocialMediaItem[];
};
