"use client";

import { useEffect, useRef } from "react";
import { Link } from "@/src/i18n/navigation";
import JobLocationMap from "./JobLocationMap ";
import { X, MapPin, Briefcase, Laptop, Clock, Bookmark } from "lucide-react";
import {
  type Job,
  employmentLabel,
  workModeLabel,
  formatSalary,
  daysLeft,
  deadlineText,
  tintFor,
} from "./JobCard";
import { useSaveJob } from "./useSavedJobs";

interface JobDetailDrawerProps {
  job: Job | null;
  open: boolean;
  onClose: () => void;
  saved: boolean;
  onToggleSave: (id: string) => void;
}

export default function JobDetailDrawer({
  job,
  open,
  onClose,
  saved,
  onToggleSave,
}: JobDetailDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const handleSave = useSaveJob(onToggleSave);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  const days = job ? daysLeft(job.deadline) : 0;
  const closed = days < 0;
  const hasCoords =
    typeof job?.latitude === "number" && typeof job?.longitude === "number";
  const mapsHref = job
    ? `https://www.google.com/maps/search/?api=1&query=${
        hasCoords
          ? `${job.latitude},${job.longitude}`
          : encodeURIComponent(job.location)
      }`
    : "#";

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      {/* overlay */}
      <div
        onClick={onClose}
        aria-hidden
        className={`absolute inset-0 bg-slate-900/40 transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      {/* panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-drawer-title"
        aria-hidden={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {job && (
          <>
            {/* header */}
            <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5">
              {job.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={job.logoUrl}
                  alt=""
                  className="size-14 shrink-0 rounded-xl border border-slate-100 object-contain"
                />
              ) : (
                <div
                  aria-hidden
                  className={`grid size-14 shrink-0 place-items-center rounded-xl text-xl font-semibold ${tintFor(job.company)}`}
                >
                  {job.company.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2
                  id="job-drawer-title"
                  className="text-xl font-bold leading-snug text-slate-900"
                >
                  {job.title}
                </h2>
                <p className="text-sm text-slate-500">{job.company}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close job details"
                className="-m-1.5 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-[#07c4ec]"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-slate-400" aria-hidden />
                  {job.location}
                </li>
                <li className="flex items-center gap-1.5">
                  <Briefcase className="size-4 text-slate-400" aria-hidden />
                  {employmentLabel[job.employmentType]}
                </li>
                <li className="flex items-center gap-1.5">
                  <Laptop className="size-4 text-slate-400" aria-hidden />
                  {workModeLabel[job.workMode]}
                </li>
              </ul>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-400">Salary per month</p>
                  <p className="mt-0.5 text-lg font-bold text-[#4fb82a]">
                    {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-400">Apply before</p>
                  <p className="mt-0.5 text-base font-semibold text-slate-800">
                    {new Date(job.deadline).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <p
                    className={`mt-0.5 flex items-center gap-1 text-xs ${days >= 0 && days <= 3 ? "text-amber-700" : "text-slate-500"}`}
                  >
                    <Clock className="size-3.5" aria-hidden />
                    {deadlineText(days)}
                  </p>
                </div>
              </div>

              {job.description && (
                <section>
                  <h3 className="mb-2 text-base font-semibold text-slate-900">
                    About the role
                  </h3>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {job.description}
                  </p>
                </section>
              )}

              {job.requirements && job.requirements.length > 0 && (
                <section>
                  <h3 className="mb-2 text-base font-semibold text-slate-900">
                    Requirements
                  </h3>
                  <ul className="space-y-2">
                    {job.requirements.map((r) => (
                      <li
                        key={r}
                        className="flex gap-2.5 text-sm leading-relaxed text-slate-600"
                      >
                        <span
                          aria-hidden
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[#71dd37]"
                        />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h3 className="mb-2 text-base font-semibold text-slate-900">
                  Location
                </h3>
                <div className="mb-3 flex items-start gap-1.5 text-sm">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-slate-400"
                    aria-hidden
                  />
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={mapsHref}
                    className="min-w-0 truncate text-[#07c4ec] hover:underline"
                  >
                    {mapsHref}
                  </a>
                </div>

                {/* mounted only while open, keyed per job so the map re-centers */}
                {open && hasCoords && (
                  <JobLocationMap
                    key={job.id}
                    lat={job.latitude!}
                    lng={job.longitude!}
                  />
                )}
              </section>
            </div>

            {/* footer */}
            <div className="flex gap-5 border-t border-slate-100 px-6 py-4">
              <button
                type="button"
                onClick={() => handleSave(job.id)}
                aria-pressed={saved}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#07c4ec] ${
                  saved
                    ? "border-[#07c4ec] text-[#07c4ec]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Bookmark
                  className="size-4"
                  fill={saved ? "currentColor" : "none"}
                />
                {saved ? "Saved" : "Save"}
              </button>

              {closed ? (
                <span className="flex-1 rounded-lg bg-slate-100 py-2.5 text-center text-sm font-semibold text-slate-500">
                  Applications closed
                </span>
              ) : (
                <Link
                  href={`/jobs/${job.id}/apply`}
                  className="flex-1 rounded-lg bg-[#71dd37] py-2.5 text-center text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#07c4ec]"
                >
                  Apply now
                </Link>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
