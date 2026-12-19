import * as Yup from "yup";

export const socialMediaSchema = Yup.object({
  candidateId: Yup.string().required("candidateId is required"),
  socialMediaName: Yup.string(),
  socialMediaLink: Yup.string(),
});
