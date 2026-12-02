export const industry = [
  {
    id: 1,
    name: "Information Technology",
    code: "IT",
    description: "Software development, IT services, and technology",
    is_active: true,
  },
  {
    id: 2,
    name: "Banking & Finance",
    code: "BANKING_FINANCE",
    description: "Banking, financial services, and investment",
    is_active: true,
  },
  {
    id: 3,
    name: "Education & Training",
    code: "EDUCATION",
    description: "Schools, universities, and professional training",
    is_active: true,
  },
  {
    id: 4,
    name: "Healthcare & Medical",
    code: "HEALTHCARE",
    description: "Hospitals, clinics, and medical services",
    is_active: true,
  },
  {
    id: 5,
    name: "Manufacturing",
    code: "MANUFACTURING",
    description: "Industrial production and manufacturing",
    is_active: true,
  },
  {
    id: 6,
    name: "Construction & Engineering",
    code: "CONSTRUCTION_ENGINEERING",
    description: "Construction, architecture, and engineering",
    is_active: true,
  },
  {
    id: 7,
    name: "Retail & Wholesale",
    code: "RETAIL_WHOLESALE",
    description: "Retail stores, wholesale, and distribution",
    is_active: true,
  },
  {
    id: 8,
    name: "Hospitality & Tourism",
    code: "HOSPITALITY_TOURISM",
    description: "Hotels, restaurants, and tourism services",
    is_active: true,
  },
  {
    id: 9,
    name: "Transportation & Logistics",
    code: "TRANSPORT_LOGISTICS",
    description: "Transportation, shipping, and supply chain",
    is_active: true,
  },
  {
    id: 10,
    name: "Marketing & Advertising",
    code: "MARKETING_ADVERTISING",
    description: "Digital marketing, advertising, and public relations",
    is_active: true,
  },
] as const;

export const employmentTypes = [
  {
    id: 1,
    name: "Full-time",
  },
  {
    id: 2,
    name: "Part-time",
  },
  {
    id: 3,
    name: "Contract",
  },
  {
    id: 4,
    name: "Internship",
  },
] as const;

export const workMode = [
  {
    id: 1,
    name: "On-site",
  },
  {
    id: 2,
    name: "Remote",
  },
  {
    id: 3,
    name: "Hybrid",
  },
] as const;

export const jobSteps = [
  { id: "basic", title: "Basic Info" },
  { id: "description", title: "Description" },
  { id: "requirements", title: "Requirements" },
  { id: "salary", title: "Salary" },
  { id: "publishing", title: "Publishing" },
] as const;

export const salaryTypes = [
  { name: "Monthly" },
  { name: "Daily" },
  { name: "Hourly" },
  { name: "Negotiable" },
] as const;

export const currencies = [{ name: "USD" }, { name: "KHR" }];

export const benefitOptions = [
  { name: "Bonus" },
  { name: "Health Insurance" },
  { name: "Allowance" },
  { name: "Training" },
  { name: "Paid Leave" },
] as const;

export const jobStatuses = [{ name: "Draft" }, { name: "Published" }];
export const visibilityOptions = [{ name: "Public" }, { name: "Private" }];
