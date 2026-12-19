"use client";

import { use, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Form, Formik } from "formik";
import * as Yup from "yup";
import { AlertCircle, CheckCircle2, KeyRound, LogOut } from "lucide-react";
import { authClient } from "@/src/lib/auth-client";
import { decodeUserId } from "@/src/lib/utils";
import { TextFormField } from "@/src/components/common/AppFormField";

const profileSchema = Yup.object({
    name: Yup.string()
        .trim()
        .min(2, "Name is too short")
        .max(60, "Name is too long")
        .required("Name is required"),
});

function getInitials(name?: string | null, email?: string | null) {
    return (name || email || "?")
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

export default function AccountDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;

    const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

    const handleLogout = async () => {
        await authClient.signOut({
            fetchOptions: { onSuccess: () => router.push("/sign-in") },
        });
    };

    if (isPending) {
        return (
            <div className="mx-auto max-w-3xl space-y-6 p-6">
                <div className="h-40 animate-pulse rounded-[6px] bg-white" />
                <div className="h-56 animate-pulse rounded-[6px] bg-white" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <div className="rounded-[6px] bg-white p-6 text-center shadow-sm">
                    <p className="text-sm text-gray-600">You need to sign in to view this page.</p>
                    <button
                        onClick={() => router.push("/sign-in")}
                        className="btn-gradient mt-4 cursor-pointer rounded-[6px] px-5 py-2.5 text-sm font-medium text-white"
                    >
                        Sign in
                    </button>
                </div>
            </div>
        );
    }

    // The URL id must belong to the signed-in user
    if (decodeUserId(id) !== user.id) {
        return (
            <div className="mx-auto max-w-3xl p-6">
                <div className="rounded-[6px] bg-white p-6 text-center shadow-sm">
                    <p className="text-sm text-gray-600">You can only view your own account.</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 cursor-pointer rounded-[6px] bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-200"
                    >
                        Go back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            {/* Profile header */}
            <section className="flex flex-col items-center gap-4 rounded-[6px] bg-white p-6 shadow-sm sm:flex-row">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full ring-2 ring-[#14533f]/30">
                    {user.image ? (
                        <Image
                            key={user.image}
                            src={user.image}
                            alt={user.name || "User"}
                            width={80}
                            height={80}
                            className="h-full w-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="flex h-full w-full items-center justify-center rounded-full bg-[#14533f] text-xl font-semibold text-white">
                            {getInitials(user.name, user.email)}
                        </span>
                    )}
                </div>

                <div className="min-w-0 text-center sm:text-left">
                    <h1 className="truncate text-xl font-semibold text-gray-900">
                        {user.name || "Account"}
                    </h1>
                    <p className="truncate text-sm text-gray-500">{user.email}</p>
                    <span
                        className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            user.emailVerified
                                ? "bg-[#E8FADF] text-[#4c9a1f]"
                                : "bg-amber-50 text-amber-600"
                        }`}
                    >
                        {user.emailVerified ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                            <AlertCircle className="h-3.5 w-3.5" />
                        )}
                        {user.emailVerified ? "Email verified" : "Email not verified"}
                    </span>
                </div>
            </section>

            {/* Profile form */}
            <section className="rounded-[6px] bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900">Profile</h2>
                <p className="mt-1 text-sm text-gray-500">Update the name shown on your account.</p>

                <Formik
                    enableReinitialize
                    initialValues={{ name: user.name ?? "", email: user.email }}
                    validationSchema={profileSchema}
                    onSubmit={async (values, { setSubmitting }) => {
                        setStatus(null);
                        const { error } = await authClient.updateUser({ name: values.name.trim() });
                        if (error) {
                            setStatus({ type: "error", message: error.message || "Could not update profile." });
                        } else {
                            setStatus({ type: "success", message: "Profile updated." });
                            router.refresh(); // refresh server-rendered header
                        }
                        setSubmitting(false);
                    }}
                >
                    {({ isSubmitting, dirty }) => (
                        <Form className="mt-6 space-y-6">
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <TextFormField name="name" label="Full name" />
                                <TextFormField name="email" label="Email" disabled />
                            </div>

                            {status && (
                                <p
                                    className={`text-sm ${
                                        status.type === "success" ? "text-[#4c9a1f]" : "text-[#ff3e1d]"
                                    }`}
                                    role="status"
                                >
                                    {status.message}
                                </p>
                            )}

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={!dirty || isSubmitting}
                                    className="btn-gradient cursor-pointer rounded-[6px] px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSubmitting ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </section>

            {/* Security */}
            <section className="rounded-[6px] bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-gray-900">Security</h2>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-800">Password</p>
                        <p className="text-sm text-gray-500">Change the password you use to sign in.</p>
                    </div>
                    <button
                        onClick={() => router.push("/change-password")}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-200"
                    >
                        <KeyRound className="h-4 w-4" />
                        Change password
                    </button>
                </div>

                <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-800">Sign out</p>
                        <p className="text-sm text-gray-500">End your session on this device.</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-[#ff3e1d]/30 px-4 py-2.5 text-sm font-medium text-[#ff3e1d] transition-colors hover:bg-[#ff3e1d]/5"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign out
                    </button>
                </div>
            </section>
        </div>
    );
}