// app/(auth)/reset-password/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/public/logo/logo.png";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FiArrowLeft, FiCheck, FiAlertCircle } from "react-icons/fi";
import { PasswordField } from "@/src/components/common/AppFormField";
import { resetPassword } from "@/src/lib/auth-client";
import AppButton from "@/src/components/common/AppButton";
import { ResetPasswordValues } from "@/src/features/auth/type";

const initialValues: ResetPasswordValues = { newPassword: "", confirmPassword: "" };

const validationSchema = Yup.object({
    newPassword: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .required("New password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords must match")
        .required("Please confirm your password"),
});

const showError = (title: string, text: string) =>
    Swal.fire({
        icon: "error",
        title,
        text,
        confirmButtonText: "Try again",
        confirmButtonColor: "#0f172a",
    });

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const [done, setDone] = useState(false);

    // Redirect after success, and clean up the timer if the user leaves first
    useEffect(() => {
        if (!done) return;
        const timer = setTimeout(() => router.push("/sign-in"), 2500);
        return () => clearTimeout(timer);
    }, [done, router]);

    const handleSubmit = async (
        values: ResetPasswordValues,
        { setSubmitting }: { setSubmitting: (v: boolean) => void }
    ) => {
        if (!token) {
            showError("Invalid reset link", "This reset link is invalid or has expired.");
            setSubmitting(false);
            return;
        }

        try {
            const { error } = await resetPassword({
                newPassword: values.newPassword,
                token,
            });

            if (error) {
                showError(
                    "Could not reset password",
                    error.message ?? "This reset link is invalid or has expired."
                );
                return;
            }

            setDone(true);
        } catch {
            showError("Could not reset password", "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // 1. Missing token
    if (!token) {
        return (
            <>
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <FiAlertCircle className="text-xl" aria-hidden />
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Invalid reset link
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    This password reset link is missing or has expired. Please request a new one.
                </p>
                <Link
                    href="/forgot-password"
                    className="mt-8 block rounded-xl bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#07c4ec]/40"
                >
                    Request a new link
                </Link>
            </>
        );
    }

    // 2. Success
    if (done) {
        return (
            <>
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#71dd37]/20 text-[#3f9a12]">
                    <FiCheck className="text-xl" aria-hidden />
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Password reset
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Your password has been updated. Redirecting you to sign in…
                </p>
                <Link
                    href="/sign-in"
                    className="mt-8 block rounded-xl bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#07c4ec]/40"
                >
                    Go to sign in
                </Link>
            </>
        );
    }

    // 3. Form
    return (
        <>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Reset your password
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Enter a new password for your account.
            </p>

            <div className="mt-8">
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isSubmitting }) => (
                        <Form noValidate className="flex flex-col gap-5">
                            <PasswordField
                                name="newPassword"
                                label="New password"
                                placeholder="At least 8 characters"
                                autoComplete="new-password"
                                id="reset-password-new"
                            />

                            <PasswordField
                                name="confirmPassword"
                                label="Confirm password"
                                placeholder="Re-enter your new password"
                                autoComplete="new-password"
                                id="reset-password-confirm"
                            />

                            <AppButton
                                type="submit"
                                disabled={isSubmitting}
                                loading={isSubmitting}
                                loadingText="Resetting…"
                                id="reset-password-submit"
                            >
                                Reset password
                            </AppButton>
                        </Form>
                    )}
                </Formik>
            </div>
        </>
    );
}

export default function ResetPasswordPage() {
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
                            <ResetPasswordForm />
                        </Suspense>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        Remembered it?{" "}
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