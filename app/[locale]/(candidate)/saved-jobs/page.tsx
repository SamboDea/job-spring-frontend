"use client";

import JobList from "@/src/components/website/jobs/JobList";
import { useSavedJobs } from "@/src/components/website/jobs/useSavedJobs";

export default function SavedJobsPage() {
  const { jobs } = useSavedJobs();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Saved jobs
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {jobs.length === 0
            ? "Jobs you save will show up here."
            : `${jobs.length} ${jobs.length === 1 ? "job" : "jobs"} saved`}
        </p>
      </div>

      <JobList
        jobs={jobs}
        emptyTitle="You haven't saved any jobs yet"
        emptyText="Tap the bookmark on a job to keep it here for later."
      />
    </div>
  );
}
