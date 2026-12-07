import Link from "next/link";
import Image from "next/image";
import { FiSearch, FiMapPin, FiCheck } from "react-icons/fi";
import Illustration from "@/public/illustration/register.png";

const popularSearches = ["Developer", "Designer", "Accountant", "Marketing", "Customer service"];

const highlights = ["Verified listings", "Smart recommendations", "Simple applications"];

export default function HomePage() {
    return (
        <div className="min-h-screen bg-white font-sans text-slate-800">
            <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-20 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
                    {/* LEFT: content */}
                    <div className="lg:col-span-7">
                        <h1 className="max-w-2xl text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
                            Find your next job, faster.
                        </h1>

                        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                            JobSpring connects you with forward-thinking companies. Browse
                            verified listings and apply in a few clicks.
                        </p>

                        {/* Search: plain GET form, works without JS and lands on /jobs?q=...&location=... */}
                        <form
                            action="/jobs"
                            method="get"
                            role="search"
                            className="mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition focus-within:border-[#07c4ec] focus-within:ring-4 focus-within:ring-[#07c4ec]/15 sm:flex-row sm:items-center"
                        >
                            <label className="flex flex-1 items-center gap-3 px-3">
                                <FiSearch className="shrink-0 text-slate-400" aria-hidden />
                                <span className="sr-only">Job title or keyword</span>
                                <input
                                    type="text"
                                    name="q"
                                    placeholder="Job title or keyword"
                                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
                                />
                            </label>

                            <div className="hidden h-6 w-px bg-slate-200 sm:block" aria-hidden />

                            <label className="flex flex-1 items-center gap-3 border-t border-slate-100 px-3 sm:border-t-0">
                                <FiMapPin className="shrink-0 text-slate-400" aria-hidden />
                                <span className="sr-only">Location</span>
                                <input
                                    type="text"
                                    name="location"
                                    placeholder="Phnom Penh"
                                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
                                />
                            </label>

                            <button
                                type="submit"
                                className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#07c4ec]/40"
                            >
                                Search jobs
                            </button>
                        </form>

                        {/* Quick searches */}
                        <div className="mt-5 flex max-w-2xl flex-wrap items-center gap-2 text-sm">
                            <span className="text-slate-500">Popular:</span>
                            {popularSearches.map((term) => (
                                <Link
                                    key={term}
                                    href={`/jobs?q=${encodeURIComponent(term)}`}
                                    className="rounded-full border border-slate-200 px-3 py-1 text-slate-600 transition hover:border-[#07c4ec] hover:text-slate-900"
                                >
                                    {term}
                                </Link>
                            ))}
                        </div>

                        {/* Value points */}
                        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                            {highlights.map((item) => (
                                <li key={item} className="flex items-center gap-2">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#71dd37]/20 text-[#3f9a12]">
                                        <FiCheck className="text-xs" aria-hidden />
                                    </span>
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* RIGHT: illustration */}
                    <div className="lg:col-span-5">
                        <div className="relative mx-auto max-w-md rounded-[2rem] bg-gradient-to-br from-[#07c4ec]/10 via-white to-[#71dd37]/10 p-6 ring-1 ring-slate-200/70 sm:p-8 lg:max-w-none">
                            <Image
                                src={Illustration}
                                alt="Job seekers creating their JobSpring profile"
                                priority
                                className="h-auto w-full object-contain"
                            />

                            {/* One accent card, desktop only */}
                            <div className="absolute -bottom-5 left-6 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200/70 md:flex">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#71dd37]/20 text-[#3f9a12]">
                                    <FiCheck aria-hidden />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">Verified employers</p>
                                    <p className="text-xs text-slate-500">Every listing is reviewed</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}