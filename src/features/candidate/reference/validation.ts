import * as yup from "yup";

export const referenceValidationSchema = yup.object({
  fullName: yup.string().required("fullName is required"),
  position: yup.string().required("position is required"),
  phoneNumber: yup.string().required("position is required"),
  email: yup.string().required("Email is required"),
});
