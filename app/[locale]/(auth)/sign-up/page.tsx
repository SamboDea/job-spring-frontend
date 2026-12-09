"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/logo/logo.png";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { FiArrowLeft } from "react-icons/fi";
import { TextFormField, PasswordField } from "@/src/components/common/AppFormField";
import useAuth from "@/src/hooks/useAuth";
import { RegisterValues } from "@/src/features/auth/type";
import AppButton from "@/src/components/common/AppButton";

const initialValues: RegisterValues = {
    name: "",
    email: "",
    password: "",
    role: "candidate",
};

const validationSchema = Yup.object({
    name: Yup.string().min(2, "Name must be at least 2 characters").required("Full name is required"),
    email: Yup.string().email("Invalid email address").required("Email is required"),
    password: Yup.string().min(8, "Password must be at least 8 characters").required("Password is required"),
    role: Yup.string()
        .oneOf(["candidate", "company"], "Please select a valid account type.")
        .required("Account type is required"),
});

const accountTypes = [
    { value: "candidate", label: "Job seeker", hint: "Find and apply for jobs" },
    { value: "company", label: "Company", hint: "Post jobs and hire" },
];

function SignUpForm() {
    const { authError, signUp } = useAuth();

    useEffect(() => {
        if (!authError) return;
        Swal.fire({
            icon: "error",
            title: "Could not create account",
            text: authError,
            confirmButtonText: "Try again",
            confirmButtonColor: "#0f172a",
        });
    }, [authError]);

    const handleSubmit = async (
        values: RegisterValues,
        { setSubmitting }: { setSubmitting: (v: boolean) => void }
    ) => {
        await signUp(values, setSubmitting);
    };

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
        >
            {({ isSubmitting }) => (
                <Form noValidate className="flex flex-col gap-5">
                    <fieldset>
                        <legend className="mb-2 text-sm font-medium text-slate-700">
                            I&apos;m signing up as
                        </legend>
                        <div className="grid grid-cols-2 gap-3">
                            {accountTypes.map((type) => (
                                <label key={type.value} className="cursor-pointer">
                                    <Field type="radio" name="role" value={type.value} className="peer sr-only" />
                                    <div className="rounded-xl border border-slate-200 p-3 transition hover:border-slate-300 peer-checked:border-[#07c4ec] peer-checked:bg-[#07c4ec]/5 peer-checked:ring-2 peer-checked:ring-[#07c4ec]/20 peer-focus-visible:ring-4 peer-focus-visible:ring-[#07c4ec]/40">
                                        <p className="text-sm font-semibold text-slate-900">{type.label}</p>
                                        <p className="mt-0.5 text-xs text-slate-500">{type.hint}</p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    <TextFormField
                        name="name"
                        label="Full name"
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        id="register-name"
                    />

                    <TextFormField
                        name="email"
                        label="Email address"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        id="register-email"
                    />

                    <PasswordField
                        name="password"
                        label="Password"
                        placeholder="At least 8 characters"
                        autoComplete="new-password"
                        id="register-password"
                    />

                    <AppButton type="submit" loading={isSubmitting} loadingText="Creating account...">
                        Create account
                    </AppButton>
                </Form>
            )}
        </Formik>
    );
}

export default function SignUpPage() {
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
                            Create your account
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Join JobSpring and start your career journey today.
                        </p>

                        <div className="mt-8">
                            <Suspense fallback={null}>
                                <SignUpForm />
                            </Suspense>
                        </div>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        Already have an account?{" "}
                        <Link
                            href="/sign-in"
                            className="font-semibold text-slate-900 underline decoration-[#07c4ec] decoration-2 underline-offset-4 hover:text-[#047a96]"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </main>
        </div>
    );
}