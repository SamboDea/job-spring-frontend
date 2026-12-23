"use client";

import AnimatedLogo from "@/src/components/website/AnimatedLogo";
import JobList from "@/src/components/website/jobs/JobList";
import MissionVision from "@/src/components/website/MissionVision";
import OurTeam from "@/src/components/website/OurTeam";
import Link from "next/link";
import { FiZap } from "react-icons/fi";

export default function HomePage() {
  return (
    <div className="bg-white min-h-screen text-slate-800 font-sans">
      <section className="relative w-full max-w-7xl mx-auto py-12 overflow-hidden">
        <div className="absolute top-10 left-10 w-80 h-80 bg-[#07c4ec]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#71dd37]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/60 mb-6 text-xs font-semibold text-slate-600 shadow-sm animate-pulse">
            <FiZap className="text-[#07c4ec]" />
            <span>Discover the next level of career platforms</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6">
            Find Your <span className="g-text">Dream Job Faster</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mb-10 leading-relaxed font-medium">
            JobSpring bridges the gap between top professionals and
            forward-thinking companies. Discover verified listings, smart
            recommendations, and an easier application workflow.
          </p>
        </div>
      </section>
      <section className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 flex-1 basis-60">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Latest jobs
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Fresh openings from companies hiring in Cambodia.
            </p>
          </div>
          <Link
            href="/jobs"
            className="shrink-0 py-1 text-sm font-semibold text-[#07c4ec] hover:underline"
          >
            View all jobs
          </Link>
        </div>
        <JobList />
      </section>
      <MissionVision />
      <OurTeam />
    </div>
  );
}
