type Extra = { source?: string };

export function reportError(
    error: unknown,
    user?: { name: string; email: string } | null,
    extra: Extra = {}
) {
    const err = error instanceof Error ? error : new Error(String(error));

    const payload = JSON.stringify({
        message: err.message,
        stack: err.stack,
        source: extra.source ?? "client",
        url: typeof window !== "undefined" ? window.location.href : "",
        user: user ?? null,
    });

    // keepalive so the request survives page unloads; retry once on failure
    fetch("/api/report-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: payload,
    }).catch(() => {
        // Single silent retry after 2 s (e.g. if the page was mid-navigation)
        setTimeout(() => {
            fetch("/api/report-error", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: payload,
            }).catch(() => {});
        }, 2000);
    });
}
