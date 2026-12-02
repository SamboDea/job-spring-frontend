import * as Yup from "yup";
import { employmentTypes } from "@/src/constants/job-data";

const notInPast = (value?: Date | null) => {
  if (!value) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(value) >= today;
};

const basicInfoSchema = Yup.object({
  jobTitle: Yup.string()
    .trim()
    .min(3, "Too short")
    .max(100)
    .required("Job title is required"),
  industry: Yup.string().required("Select an industry"),
  employmentType: Yup.string()
    .oneOf(
      employmentTypes.map((emp) => emp.name),
      "Select a valid job type",
    )
    .required("Select a job type"),
  workMode: Yup.string().required("Select a work mode"),
  contactNumber: Yup.string()
    .trim()
    .matches(/^[0-9+\s-]{8,15}$/, "Enter a valid phone number")
    .required("Phone is required"),
  email: Yup.string()
    .trim()
    .email("Enter a valid email")
    .required("Email is required"),
  province: Yup.string().required("Select a province"),
  khan: Yup.string().required("Select a khan"),
  location: Yup.string().trim().required("Location is required"),
});

const descriptionSchema = Yup.object({
  description: Yup.string()
    .trim()
    .min(20, "Describe the job in more detail")
    .required("Description is required"),
});
const RequirementSchema = Yup.object({
  requirement: Yup.string()
    .trim()
    .min(20, "Describe the job in more detail")
    .required("Description is required"),
});

const emptyToUndefined = (value: unknown, original: unknown) =>
  original === "" || original === null ? undefined : value;

const salarySchema = Yup.object({
  salaryType: Yup.string()
    .oneOf(["Monthly", "Daily", "Hourly", "Negotiable"])
    .required("Select a salary type"),
  currency: Yup.string().oneOf(["USD", "KHR"]).required("Select a currency"),
  salaryVisible: Yup.boolean().required(),
  additionalBenefits: Yup.array().of(Yup.string().required()),

  // Required unless the salary is negotiable
  salaryMin: Yup.number()
    .transform(emptyToUndefined)
    .typeError("Must be a number")
    .min(0, "Cannot be negative")
    .when("salaryType", ([type], schema) =>
      type === "Negotiable"
        ? schema.notRequired()
        : schema.required("Minimum salary is required"),
    ),

  salaryMax: Yup.number()
    .transform(emptyToUndefined)
    .typeError("Must be a number")
    .min(0, "Cannot be negative")
    .when(["salaryType", "salaryMin"], ([type, min], schema) => {
      if (type === "Negotiable") return schema.notRequired();
      const required = schema.required("Maximum salary is required");
      return typeof min === "number"
        ? required.min(min, "Must be ≥ minimum salary")
        : required;
    }),
});

const publishingSchema = Yup.object({
  jobStatus: Yup.string()
    .oneOf(["Draft", "Published"])
    .required("Select a status"),
  visibility: Yup.string()
    .oneOf(["Public", "Private"])
    .required("Select visibility"),
  featured: Yup.boolean(),

  // Dates are only required when the job is published
  publishDate: Yup.date()
    .transform(emptyToUndefined)
    .typeError("Select a valid date")
    .when("jobStatus", ([status], schema) =>
      status === "Published"
        ? schema.required("Publish date is required")
        : schema.notRequired(),
    ),

  expirationDate: Yup.date()
    .transform(emptyToUndefined)
    .typeError("Select a valid date")
    .when(["jobStatus", "publishDate"], ([status, publishDate], schema) => {
      if (status !== "Published") return schema.notRequired();
      const required = schema.required("Expiration date is required");
      return publishDate instanceof Date
        ? required.min(publishDate, "Must be on or after the publish date")
        : required;
    }),
});

export const stepSchemas = [
  basicInfoSchema,
  descriptionSchema,
  RequirementSchema,
  salarySchema,
  publishingSchema,
];

export const validationSchema = basicInfoSchema
  .concat(descriptionSchema)
  .concat(RequirementSchema)
  .concat(salarySchema)
  .concat(publishingSchema);
