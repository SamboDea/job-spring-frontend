import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert, Home, LogIn } from "lucide-react";
import BackButton from "@/src/components/common/BackButton";
import { headers } from "next/headers";
import { auth } from "@/src/lib/auth";

export const metadata: Metadata = {
    title: "Access denied",
    robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function getRoleHome(role?: string): string {
    if (role === "admin" || role === "company" || role === "employer") {
        return "/dashboard";
    }
    return "/profile";
}

export default async function ForbiddenPage() {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as { role?: string } | undefined;

    const primaryHref = user ? getRoleHome(user.role) : "/sign-in";
    const primaryLabel = user ? "Go to my account" : "Sign in";
    const PrimaryIcon = user ? Home : LogIn;

    return (
        <main className="relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden bg-white px-4 py-16">
            {/* soft background shapes */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-red-100/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-100/60 blur-3xl" />

            <section className="relative z-10 mx-auto max-w-xl text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                    <ShieldAlert className="h-10 w-10 text-red-500" aria-hidden="true" />
                </div>

                <p className="text-7xl font-extrabold tracking-tight text-red-500 sm:text-8xl">
                    403
                </p>

                <h1 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
                    Access denied
                </h1>
                <p className="mt-3 text-base text-gray-600">
                    You don&apos;t have permission to view this page. If you think this is a
                    mistake, try signing in with a different account.
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href={primaryHref}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#696CFF] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5558e6]"
                    >
                        <PrimaryIcon className="h-4 w-4" aria-hidden="true" />
                        {primaryLabel}
                    </Link>
                    <BackButton label="Go back" />
                </div>
            </section>
        </main>
    );
}