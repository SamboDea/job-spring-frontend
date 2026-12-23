import { authClient } from "@/src/lib/auth-client";
import { Bookmark, Clock, MapPin, Briefcase, Laptop } from "lucide-react";
import Swal from "sweetalert2";
import { useRouter } from "@/src/i18n/navigation";

/* ---------- types (move to your shared types file if you have one) ---------- */
export type EmploymentType =
  | "FULL_TIME"
  | "PART_TIME"
  | "CONTRACT"
  | "INTERNSHIP";
export type WorkMode = "ONSITE" | "REMOTE" | "HYBRID";

export interface Job {
  id: string;
  title: string;
  company: string;
  logoUrl?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  employmentType: EmploymentType;
  workMode: WorkMode;
  salaryMin?: number;
  salaryMax?: number;
  currency?: "USD" | "KHR";
  deadline: string; // ISO date
  description?: string;
  requirements?: string[];
}

/* ---------- local helpers: swap for your jobUtils equivalents ---------- */
export const employmentLabel: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};
export const workModeLabel: Record<WorkMode, string> = {
  ONSITE: "On-site",
  REMOTE: "Remote",
  HYBRID: "Hybrid",
};

export function formatSalary(
  min?: number,
  max?: number,
  currency: "USD" | "KHR" = "USD",
) {
  if (!min && !max) return "Negotiable";
  const sym = currency === "USD" ? "$" : "៛";
  const n = (v: number) => v.toLocaleString("en-US");
  if (min && max) return `${sym}${n(min)} – ${sym}${n(max)}`;
  return min ? `From ${sym}${n(min)}` : `Up to ${sym}${n(max!)}`;
}

export function daysLeft(deadline: string) {
  const end = new Date(deadline).setHours(23, 59, 59, 999);
  return Math.ceil((end - Date.now()) / 86_400_000);
}

export function deadlineText(days: number) {
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "1 day left";
  return `${days} days left`;
}

const TILE_TINTS = [
  "bg-[#07c4ec]/12 text-[#0594b3]",
  "bg-[#71dd37]/15 text-[#3f8f16]",
  "bg-slate-100 text-slate-600",
];
export function tintFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TILE_TINTS[h % TILE_TINTS.length];
}

/* ---------- component ---------- */
interface JobCardProps {
  job: Job;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  onSelect?: (job: Job) => void;
}

export default function JobCard({
  job,
  saved = false,
  onToggleSave,
  onSelect,
}: JobCardProps) {
  const days = daysLeft(job.deadline);
  const closed = days < 0;
  const urgent = days >= 0 && days <= 3;
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const role = (session?.user as { role?: string | null } | undefined)?.role;
  const isCandidate = role?.toLowerCase() === "candidate";

  const handleSaveClick = async () => {
    // session is still loading, so we don't know yet
    if (isPending) return;

    // not logged in
    if (!session) {
      const result = await Swal.fire({
        icon: "info",
        title: "Sign in required",
        text: "Please sign in to save this job.",
        showCancelButton: true,
        confirmButtonText: "Sign in",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#07c4ec",
      });

      if (result.isConfirmed) {
        // come back to this page after signing in
        const redirectTo = window.location.pathname + window.location.search;
        router.push(`/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
      }
      return;
    }

    // logged in, but no role or not a candidate
    if (!isCandidate) {
      await Swal.fire({
        icon: "warning",
        title: "Not allowed",
        text: role
          ? "Only candidate accounts can save jobs."
          : "Your account has no role yet, so you can't save jobs.",
        confirmButtonColor: "#07c4ec",
      });
      return;
    }

    onToggleSave?.(job.id);
  };

  return (
    <article
      className={`group relative flex w-full min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition-colors focus-within:border-[#07c4ec] hover:border-[#07c4ec] sm:p-5 ${
        closed ? "opacity-60" : ""
      }`}
    >
      {/* header */}
      <div className="flex items-start gap-3.5">
        {job.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={job.logoUrl}
            alt=""
            className="size-12 shrink-0 rounded-lg border border-slate-100 object-contain"
          />
        ) : (
          <div
            aria-hidden
            className={`grid size-12 shrink-0 place-items-center rounded-lg text-lg font-semibold ${tintFor(job.company)}`}
          >
            {job.company.charAt(0)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-semibold leading-snug text-slate-900">
            {/* stretched button makes the whole card clickable */}
            <button
              type="button"
              onClick={() => onSelect?.(job)}
              className="block w-full cursor-pointer text-left outline-none before:absolute before:inset-0 before:rounded-xl before:content-['']"
            >
              {job.title}
            </button>
          </h3>
          <p className="truncate text-sm text-slate-500">{job.company}</p>
        </div>

        <button
          type="button"
          onClick={handleSaveClick}
          aria-pressed={saved}
          aria-label={
            saved ? `Remove ${job.title} from saved jobs` : `Save ${job.title}`
          }
          className={`relative z-10 -m-1.5 shrink-0 rounded-lg p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#07c4ec] ${
            saved
              ? "text-[#07c4ec]"
              : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          }`}
        >
          <Bookmark className="size-5" fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      {/* meta */}
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-600">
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

      {/* description: clamped to 2 lines */}
      {job.description && (
        <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">
          {job.description}
        </p>
      )}

      {/* footer: salary is the loudest thing on the card */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xs text-slate-400">Salary per month</p>
          <p className="text-base font-semibold text-[#4fb82a]">
            {formatSalary(job.salaryMin, job.salaryMax, job.currency)}
          </p>
        </div>
        <p
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            closed
              ? "bg-slate-100 text-slate-500"
              : urgent
                ? "bg-amber-50 text-amber-700"
                : "bg-slate-50 text-slate-500"
          }`}
        >
          <Clock className="size-3.5" aria-hidden />
          {deadlineText(days)}
        </p>
      </div>
    </article>
  );
}