"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import Logo from "@/public/logo/logo.png";
import Swal from "sweetalert2";
import { FiArrowLeft, FiMail } from "react-icons/fi";
import { sendVerificationEmail } from "@/src/lib/auth-client";
import AppButton from "@/src/components/common/AppButton";

const RESEND_COOLDOWN = 30;

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const email = (searchParams.get("email") ?? "").trim().toLowerCase();

    const [resending, setResending] = useState(false);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const showError = (text: string) =>
        Swal.fire({
            icon: "error",
            title: "Could not resend email",
            text,
            confirmButtonText: "OK",
            confirmButtonColor: "#0f172a",
        });

    const handleResend = async () => {
        if (!email) {
            showError("No email address found to resend to.");
            return;
        }

        setResending(true);

        try {
            const { error } = await sendVerificationEmail({
                email,
                callbackURL: "/sign-in",
            });

            if (error) {
                showError(error.message ?? "Failed to resend verification email.");
                return;
            }

            setCooldown(RESEND_COOLDOWN);
            Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: "A fresh verification link has been sent",
                showConfirmButton: false,
                timer: 3500,
                timerProgressBar: true,
            });
        } catch {
            showError("An error occurred while resending the email.");
        } finally {
            setResending(false);
        }
    };

    return (
        <>
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#07c4ec]/10 text-[#047a96]">
                <FiMail className="text-xl" aria-hidden />
            </span>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Check your email
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                We sent a verification link to{" "}
                <span className="break-all font-semibold text-slate-900">
                    {email || "your email address"}
                </span>
                . Click the link in the email to verify your account and sign in.
            </p>

            <div className="mt-8 flex flex-col gap-4">
                <AppButton
                    onClick={handleResend}
                    disabled={resending || cooldown > 0}
                    loading={resending}
                    loadingText="Sending…"
                >
                    {cooldown > 0 ? `Resend link in ${cooldown}s` : "Resend verification email"}
                </AppButton>

                <p className="text-center text-sm text-slate-500">
                    Can&apos;t find it? Check your spam folder.
                </p>
            </div>
        </>
    );
}

export default function VerifyEmailPage() {
    return (
        <div className="flex min-h-screen flex-col bg-slate-50">
            <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
                <Link href="/home">
                    <Image src={Logo} alt="JobSpring" width={200} height={34} priority className="h-auto w-36 sm:w-40" />
                </Link>
                <Link
                    href="/home"
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#07c4ec]/30"
                >
                    <FiArrowLeft aria-hidden />
                    Back to home
                </Link>
            </header>

            <main className="flex flex-1 items-start justify-center px-4 pb-16 pt-4 sm:items-center sm:pt-0">
                <div className="w-full max-w-md" style={{ animation: "authFadeIn 0.5s ease-out" }}>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
                        <Suspense fallback={<div className="text-center text-sm text-slate-400">Loading…</div>}>
                            <VerifyEmailContent />
                        </Suspense>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        Already verified?{" "}
                        <Link
                            href="/sign-in"
                            className="font-semibold text-slate-900 underline decoration-[#07c4ec] decoration-2 underline-offset-4 hover:text-[#047a96]"
                        >
                            Back to sign in
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}