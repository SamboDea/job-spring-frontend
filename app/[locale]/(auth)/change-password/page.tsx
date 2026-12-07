"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Logo from "@/public/logo/logo.png";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FiArrowLeft, FiCheck } from "react-icons/fi";
import { PasswordField } from "@/src/components/common/AppFormField";
import { changePassword, useSession } from "@/src/lib/auth-client";
import AppButton from "@/src/components/common/AppButton";
import { ChangePasswordValues } from "@/src/features/auth/type";

const initialValues: ChangePasswordValues = {
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
};

const validationSchema = Yup.object({
    currentPassword: Yup.string().required("Current password is required"),
    newPassword: Yup.string()
        .min(8, "Must be at least 8 characters")
        .required("New password is required")
        .notOneOf([Yup.ref("currentPassword")], "New password must be different from current password"),
    confirmNewPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords must match")
        .required("Please confirm your new password"),
});

function ChangePasswordForm() {
    const router = useRouter();
    const [done, setDone] = useState(false);

    const handleSubmit = async (
        values: ChangePasswordValues,
        { setSubmitting, resetForm }: { setSubmitting: (v: boolean) => void; resetForm: () => void }
    ) => {
        const { error } = await changePassword({
            currentPassword: values.currentPassword,
            newPassword: values.newPassword,
            revokeOtherSessions: true,
        });

        if (error) {
            Swal.fire({
                icon: "error",
                title: "Could not update password",
                text: error.message ?? "Could not update your password. Please try again.",
                confirmButtonText: "Try again",
                confirmButtonColor: "#0f172a",
            });
            setSubmitting(false);
            return;
        }

        resetForm();
        setDone(true);
        setSubmitting(false);
    };

    if (done) {
        return (
            <div className="flex flex-col items-start">
                <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#71dd37]/20 text-[#3f9a12]">
                    <FiCheck className="text-xl" aria-hidden />
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Password updated
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Your password has been changed. Your other active sessions have been signed out.
                </p>
                <div className="mt-8 w-full">
                    <AppButton onClick={() => router.push("/dashboard")}>Back to dashboard</AppButton>
                </div>
            </div>
        );
    }

    return (
        <>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Change your password
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Enter your current password and choose a new one.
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
                                name="currentPassword"
                                label="Current password"
                                placeholder="Enter your current password"
                                autoComplete="current-password"
                                id="change-password-current"
                            />

                            <PasswordField
                                name="newPassword"
                                label="New password"
                                placeholder="At least 8 characters"
                                autoComplete="new-password"
                                id="change-password-new"
                            />

                            <PasswordField
                                name="confirmNewPassword"
                                label="Confirm new password"
                                placeholder="Re-enter your new password"
                                autoComplete="new-password"
                                id="change-password-confirm"
                            />

                            <AppButton type="submit" loading={isSubmitting} loadingText="Updating…">
                                Change password
                            </AppButton>
                        </Form>
                    )}
                </Formik>
            </div>
        </>
    );
}

export default function ChangePassword() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/sign-in");
        }
    }, [isPending, session, router]);

    if (!isPending && !session) return null;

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
                        {isPending ? (
                            <div className="text-center text-sm text-slate-400">Loading…</div>
                        ) : (
                            <ChangePasswordForm />
                        )}
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        <Link
                            href="/dashboard"
                            className="font-semibold text-slate-900 underline decoration-[#07c4ec] decoration-2 underline-offset-4 hover:text-[#047a96]"
                        >
                            Back to dashboard
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}