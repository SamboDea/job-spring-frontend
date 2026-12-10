// app/[locale]/not-found.tsx
import Link from "next/link";
import { Compass, Home } from "lucide-react";
import BackButton from "@/src/components/common/BackButton";

export default function NotFound() {
    return (
        <main className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden bg-white px-4 py-16">
            {/* soft background shapes */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-100/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-100/60 blur-3xl" />

            <section className="relative z-10 mx-auto max-w-xl text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-cyan-50">
                    <Compass className="h-10 w-10 text-[#07c4ec]" aria-hidden="true" />
                </div>

                <p className="text-7xl font-extrabold tracking-tight text-[#07c4ec] sm:text-8xl">
                    404
                </p>

                <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
                    Page not found
                </h1>
                <p className="mt-3 text-base text-gray-600">
                    Sorry, the page you are looking for doesn&apos;t exist or has been moved.
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href="/home"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#696CFF] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5558e6]"
                    >
                        <Home className="h-4 w-4" aria-hidden="true" />
                        Back to Home
                    </Link>
                    <BackButton label="Go back" />
                </div>
            </section>
        </main>
    );
}