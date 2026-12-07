"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/logo/logo.png";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FiArrowLeft } from "react-icons/fi";
import { TextFormField, PasswordField } from "@/src/components/common/AppFormField";
import { LoginValues } from "@/src/features/auth/type";
import useAuth from "@/src/hooks/useAuth";
import AppButton from "@/src/components/common/AppButton";
import SocialAuthButtons from "@/src/features/auth/components/SocialAuthButtons";

const initialValues: LoginValues = { email: "", password: "" };

const validationSchema = Yup.object({
    email: Yup.string().email("Invalid email address").required("Email is required"),
    password: Yup.string().required("Password is required"),
});

function LoginForm() {
    const { handleSubmitLogin, handleSocialLogin, socialLoading, authError } = useAuth();

    useEffect(() => {
        if (!authError) return;
        Swal.fire({
            icon: "error",
            title: "Sign in failed",
            text: authError,
            confirmButtonText: "Try again",
            confirmButtonColor: "#0f172a",
        });
    }, [authError]);

    return (
        <>
            <SocialAuthButtons onSocialLogin={handleSocialLogin} loadingProvider={socialLoading} />

            <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                onSubmit={handleSubmitLogin}
            >
                {({ isSubmitting }) => (
                    <Form noValidate className="flex flex-col gap-5">
                        <TextFormField
                            name="email"
                            label="Email address"
                            type="email"
                            placeholder="you@example.com"
                            autoComplete="email"
                            id="login-email"
                        />

                        <div className="flex flex-col gap-2">
                            <PasswordField
                                name="password"
                                label="Password"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                id="login-password"
                            />
                            <Link
                                href="/forgot-password"
                                className="self-end text-sm font-medium text-[#047a96] hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <AppButton
                            type="submit"
                            loading={isSubmitting}
                            disabled={Boolean(socialLoading)}
                            loadingText="Signing in..."
                        >
                            Sign in
                        </AppButton>
                    </Form>
                )}
            </Formik>
        </>
    );
}

export default function SignInPage() {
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
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Welcome back
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Sign in to continue your career journey.
                        </p>

                        <div className="mt-8">
                            <Suspense fallback={<div className="text-center text-sm text-slate-400">Loading…</div>}>
                                <LoginForm />
                            </Suspense>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        New to JobSpring?{" "}
                        <Link
                            href="/sign-up"
                            className="font-semibold text-slate-900 underline decoration-[#07c4ec] decoration-2 underline-offset-4 hover:text-[#047a96]"
                        >
                            Create an account
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}