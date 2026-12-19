import * as Yup from "yup";

export const lagnuageValidationSchema = Yup.object({
  languageName: Yup.string().required("Language is required"),
  languageLevel: Yup.string().required("Language Level is required"),
});
