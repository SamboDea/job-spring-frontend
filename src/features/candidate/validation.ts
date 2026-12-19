import * as Yup from "yup";
import { achivementValidationSchema } from "./achievement/validation";
import { educatioValidationSchema } from "./education/validation";
import { lagnuageValidationSchema } from "./languages/validation";
import { referenceValidationSchema } from "./reference/validation";
import { workExperienceValidationSchema } from "./work-experience/validation";

export const validationSchema = Yup.object({
  workExperiences: Yup.array().of(workExperienceValidationSchema),
  educations: Yup.array().of(educatioValidationSchema),
  achievements: Yup.array().of(achivementValidationSchema),
  languages: Yup.array().of(lagnuageValidationSchema),
  references: Yup.array().of(referenceValidationSchema),
});