export const CANDIDATE_STATUSES = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
] as const;
export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  image?: string | null;
  jobId: string;
  jobTitle: string;
  experienceYears: number;
  location: string;
  matchScore: number | null; // from AI matching, null if not scored
  status: CandidateStatus;
  appliedAt: string; // ISO date
}

export interface CandidateFilters {
  search: string;
  status: CandidateStatus | "All";
  jobId: string; // "" = all jobs
  page: number;
  pageSize: number;
}

export interface CandidateListResult {
  items: Candidate[];
  total: number; // matches the current filters
  counts: Record<CandidateStatus | "All", number>; // for the status tabs
}

export interface JobOption {
  id: string;
  title: string;
}
