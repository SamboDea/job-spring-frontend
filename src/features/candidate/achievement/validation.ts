import * as Yup from "yup";

export const achivementValidationSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  achievementDate: Yup.string().required("Achievement date is required"),
});
