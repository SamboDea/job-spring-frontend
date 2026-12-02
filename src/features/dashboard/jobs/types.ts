export interface CreateJobValues {
  jobTitle: string;
  industry: string;
  employmentType: string;
  workMode: string;
  contactNumber: string;
  email: string;
  province: string;
  khan: string;
  dateline: string;
  location: string; //optional
  latitude: number | null; //optional
  longitude: number | null; //optional
  salaryType: string;
  salaryMin: string;
  salaryMax: string;
  currency: string;
  salaryVisible: boolean;
  additionalBenefits: string[];
  description: string;
  requirements: string;
  jobStatus: string;
  visibility: string;
  featured: boolean;
  publishDate: string;
  expirationDate: string;
}

export const initialValues: CreateJobValues = {
  jobTitle: "",
  industry: "",
  employmentType: "",
  workMode: "",
  contactNumber: "",
  email: "",
  province: "",
  khan: "",
  dateline: "",
  location: "",
  latitude: null,
  longitude: null,
  salaryType: "Monthly",
  salaryMin: "",
  salaryMax: "",
  currency: "USD",
  salaryVisible: true,
  additionalBenefits: [],
  description: "",
  requirements: "",
  jobStatus: "Draft",
  visibility: "Public",
  featured: false,
  publishDate: "",
  expirationDate: "",
};
