"use client";

import { useMemo, useSyncExternalStore } from "react";
import Swal from "sweetalert2";
import { useRouter } from "@/src/i18n/navigation";
import { authClient } from "@/src/lib/auth-client";
import type { Job } from "./JobCard";

/* ---------- login and role check ---------- */
export function useSaveJob(onToggleSave?: (id: string) => void) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const role = (session?.user as { role?: string | null } | undefined)?.role;

  return async (jobId: string) => {
    if (isPending) return;

    if (!session) {
      const result = await Swal.fire({
        icon: "info",
        title: "Sign in required",
        text: "Please sign in to save this job.",
        showCancelButton: true,
        confirmButtonText: "Sign in",
        confirmButtonColor: "#07c4ec",
      });

      if (result.isConfirmed) {
        const redirectTo = window.location.pathname + window.location.search;
        router.push(`/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`);
      }
      return;
    }

    if (role?.toLowerCase() !== "candidate") {
      await Swal.fire({
        icon: "warning",
        title: "Not allowed",
        text: "Only candidate accounts can save jobs.",
        confirmButtonColor: "#07c4ec",
      });
      return;
    }

    onToggleSave?.(jobId);
  };
}

/* ---------- saved list (temporary: stored in the browser) ---------- */
const KEY = "jobspring:saved-jobs";
const EVENT = "saved-jobs-changed";

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSavedJobs() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;
  const key = userId ? `jobspring:saved-jobs:${userId}` : null;

  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? (localStorage.getItem(key) ?? "[]") : "[]"),
    () => "[]",
  );
  const jobs = useMemo<Job[]>(() => JSON.parse(raw), [raw]);

  const isSaved = (id: string) => jobs.some((j) => j.id === id);

  const toggle = (job: Job) => {
    if (!key) return; // signed out: save nothing
    const next = isSaved(job.id)
      ? jobs.filter((j) => j.id !== job.id)
      : [...jobs, job];
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  };

  return { jobs, isSaved, toggle };
}
