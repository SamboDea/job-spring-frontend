"use client";

import { useEffect, useRef } from "react";
import { authClient } from "@/src/lib/auth-client";
import { reportError } from "@/src/lib/reportError";

export function ErrorTelemetry() {
    const { data: session } = authClient.useSession();
    // Keep a stable ref to the latest user so handlers don't go stale
    const userRef = useRef<{ name: string; email: string } | null>(null);

    useEffect(() => {
        userRef.current = session?.user
            ? { name: session.user.name, email: session.user.email }
            : null;
    }, [session]);

    useEffect(() => {
        // 1. Unhandled runtime JS errors (syntax errors, reference errors, etc.)
        const handleRuntimeError = (event: ErrorEvent) => {
            reportError(
                event.error || new Error(event.message),
                userRef.current,
                { source: "window-runtime-crash" }
            );
        };

        // 2. Unhandled async promise rejections (e.g. failed axios calls without .catch)
        const handlePromiseRejection = (event: PromiseRejectionEvent) => {
            const reason = event.reason;
            reportError(
                reason instanceof Error ? reason : new Error(String(reason)),
                userRef.current,
                { source: "unhandled-promise" }
            );
        };

        window.addEventListener("error", handleRuntimeError);
        window.addEventListener("unhandledrejection", handlePromiseRejection);

        return () => {
            window.removeEventListener("error", handleRuntimeError);
            window.removeEventListener("unhandledrejection", handlePromiseRejection);
        };
    }, []); // Bind once; userRef always has the latest user

    return null;
}
