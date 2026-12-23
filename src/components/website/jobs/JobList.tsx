"use client";

import { useCallback, useState } from "react";
import JobCard, { type Job } from "./JobCard";
import JobDetailDrawer from "./JobDetailDrawer";
import { useSavedJobs } from "./useSavedJobs";

const day = 86_400_000;
const sampleJobs: Job[] = [
  {
    id: "1",
    latitude: 11.5564,
    longitude: 104.9282,
    title: "Frontend Developer",
    company: "Wing Bank",
    location: "Phnom Penh",
    employmentType: "FULL_TIME",
    workMode: "HYBRID",
    salaryMin: 800,
    salaryMax: 1400,
    deadline: new Date(Date.now() + 2 * day).toISOString(),
    description:
      "Build and maintain customer-facing web features for our mobile money platform.\nYou will work with designers and backend engineers to ship fast, accessible interfaces.",
    requirements: [
      "1+ year of experience with React and TypeScript",
      "Comfortable consuming REST APIs",
      "Good written English and Khmer",
    ],
  },
  {
    id: "2",
    latitude: 11.5449,
    longitude: 104.8922,
    title: "Java Spring Boot Engineer",
    company: "ABA Bank",
    location: "Phnom Penh",
    employmentType: "FULL_TIME",
    workMode: "ONSITE",
    salaryMin: 1200,
    salaryMax: 2200,
    deadline: new Date(Date.now() + 14 * day).toISOString(),
    description:
      "Design and build backend services that power our banking products.",
    requirements: [
      "Strong Java fundamentals",
      "Experience with Spring Boot and PostgreSQL",
    ],
  },
  {
    id: "3",
    title: "IT Support Intern",
    company: "EZECOM",
    location: "Siem Reap",
    employmentType: "INTERNSHIP",
    workMode: "ONSITE",
    deadline: new Date(Date.now() + 7 * day).toISOString(),
    description:
      "Support our field and office teams with hardware, network and account issues.",
    requirements: [
      "Final-year IT student or recent graduate",
      "Basic networking knowledge",
    ],
  },
];

interface JobListProps {
  jobs?: Job[];
  emptyTitle?: string;
  emptyText?: string;
}

export default function JobList({
  jobs = sampleJobs,
  emptyTitle = "No jobs match your search",
  emptyText = "Try a different keyword or clear your filters.",
}: JobListProps) {
  const { isSaved, toggle } = useSavedJobs();
  const [selected, setSelected] = useState<Job | null>(null);
  const [open, setOpen] = useState(false);

  const toggleSave = (id: string) => {
    // also check `selected` in case the job left the list while the drawer is open
    const job =
      jobs.find((j) => j.id === id) ??
      (selected?.id === id ? selected : undefined);
    if (job) toggle(job);
  };

  const openDrawer = (job: Job) => {
    setSelected(job);
    setOpen(true);
  };
  const closeDrawer = useCallback(() => setOpen(false), []);

  if (jobs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center">
        <p className="font-medium text-slate-700">{emptyTitle}</p>
        <p className="mt-1 text-sm text-slate-500">{emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <li key={job.id} className="flex">
            <div className="flex-1">
              <JobCard
                job={job}
                saved={isSaved(job.id)}
                onToggleSave={toggleSave}
                onSelect={openDrawer}
              />
            </div>
          </li>
        ))}
      </ul>

      <JobDetailDrawer
        job={selected}
        open={open}
        onClose={closeDrawer}
        saved={selected ? isSaved(selected.id) : false}
        onToggleSave={toggleSave}
      />
    </>
  );
}