"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/logo/logo.png";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FiArrowLeft } from "react-icons/fi";
import { TextFormField } from "@/src/components/common/AppFormField";
import { requestPasswordReset } from "@/src/lib/auth-client";
import AppButton from "@/src/components/common/AppButton";
import { ForgotPasswordValues } from "@/src/features/auth/type";

const initialValues: ForgotPasswordValues = { email: "" };

const validationSchema = Yup.object({
    email: Yup.string().email("Invalid email address").required("Email is required"),
});

export default function ForgotPasswordPage() {
    const [sent, setSent] = useState(false);

    const handleSubmit = async (
        values: ForgotPasswordValues,
        { setSubmitting }: { setSubmitting: (v: boolean) => void }
    ) => {
        try {
            await requestPasswordReset({
                email: values.email,
                redirectTo: "/reset-password",
            });
            setSent(true);
        } catch {
            Swal.fire({
                icon: "error",
                title: "Could not send reset link",
                text: "Something went wrong. Please try again.",
                confirmButtonText: "Try again",
                confirmButtonColor: "#0f172a",
            });
        } finally {
            setSubmitting(false);
        }
    };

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
                        {sent ? (
                            <>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    Check your email
                                </h1>
                                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                    If an account exists for that email, we&apos;ve sent a link to reset your password.
                                </p>

                                <div className="mt-8 flex flex-col gap-4">
                                    <Link
                                        href="/sign-in"
                                        className="rounded-xl bg-slate-900 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#07c4ec]/40"
                                    >
                                        Back to sign in
                                    </Link>
                                    <p className="text-center text-sm text-slate-500">
                                        Didn&apos;t get it? Check your spam folder or{" "}
                                        <button
                                            type="button"
                                            onClick={() => setSent(false)}
                                            className="font-medium text-[#047a96] hover:underline"
                                        >
                                            try again
                                        </button>
                                        .
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    Forgot your password?
                                </h1>
                                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                    Enter your email and we&apos;ll send you a link to reset it.
                                </p>

                                <div className="mt-8">
                                    <Formik
                                        initialValues={initialValues}
                                        validationSchema={validationSchema}
                                        onSubmit={handleSubmit}
                                    >
                                        {({ isSubmitting }) => (
                                            <Form noValidate className="flex flex-col gap-5">
                                                <TextFormField
                                                    name="email"
                                                    label="Email address"
                                                    type="email"
                                                    placeholder="you@example.com"
                                                    autoComplete="email"
                                                    id="forgot-password-email"
                                                />

                                                <AppButton
                                                    type="submit"
                                                    disabled={isSubmitting}
                                                    loading={isSubmitting}
                                                    loadingText="Sending…"
                                                    id="forgot-password-submit"
                                                >
                                                    Send reset link
                                                </AppButton>
                                            </Form>
                                        )}
                                    </Formik>
                                </div>
                            </>
                        )}
                    </div>

                    {!sent && (
                        <p className="mt-6 text-center text-sm text-slate-600">
                            Remembered it?{" "}
                            <Link
                                href="/sign-in"
                                className="font-semibold text-slate-900 underline decoration-[#07c4ec] decoration-2 underline-offset-4 hover:text-[#047a96]"
                            >
                                Back to sign in
                            </Link>
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}