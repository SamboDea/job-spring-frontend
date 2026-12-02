"use client";

import { useMemo, useState } from "react";
import { Button } from "@/src/components/common/Button";
import { StatusBadge } from "@/src/components/tables/StatusBadge";
import { Field, Notice, PageHeader, SettingsCard, Toggle, simulateRequest } from "@/src/features/dashboard/components/SettingUI";

type SessionRow = {
    id: string;
    device: string;
    browser: string;
    ip: string;
    location: string;
    lastActive: string;
    current: boolean;
};

const INITIAL_SESSIONS: SessionRow[] = [
    { id: "s1", device: "Windows PC", browser: "Chrome 131", ip: "103.85.xx.12", location: "Phnom Penh, KH", lastActive: "Active now", current: true },
    { id: "s2", device: "iPhone", browser: "Safari", ip: "175.100.xx.40", location: "Phnom Penh, KH", lastActive: "2 hours ago", current: false },
    { id: "s3", device: "MacBook", browser: "Firefox 133", ip: "36.37.xx.8", location: "Siem Reap, KH", lastActive: "Yesterday", current: false },
    { id: "s4", device: "Android", browser: "Chrome Mobile", ip: "117.20.xx.77", location: "Battambang, KH", lastActive: "3 days ago", current: false },
];

const MIN_LENGTH = 8; // same as minPasswordLength in auth.ts

function strength(pw: string) {
    const score = [
        pw.length >= MIN_LENGTH,
        pw.length >= 12,
        /[a-z]/.test(pw) && /[A-Z]/.test(pw),
        /\d/.test(pw),
        /[^A-Za-z0-9]/.test(pw),
    ].filter(Boolean).length;
    if (!pw) return { level: 0, label: "" };
    if (score <= 2) return { level: 1, label: "Weak" };
    if (score === 3) return { level: 2, label: "Fair" };
    if (score === 4) return { level: 3, label: "Good" };
    return { level: 4, label: "Strong" };
}

const METER = ["", "bg-[#ff3e1d]", "bg-[#ffab00]", "bg-[#03c3ec]", "bg-[#71dd37]"];

export function SecuritySettings() {
    /* ---------- change password ---------- */
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [signOutOthers, setSignOutOthers] = useState(true);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [pwNotice, setPwNotice] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

    const s = strength(next);

    const errors = useMemo(() => {
        const e: { current?: string; next?: string; confirm?: string } = {};
        if (!current) e.current = "Enter your current password.";
        if (next.length < MIN_LENGTH) e.next = `Use at least ${MIN_LENGTH} characters.`;
        else if (next === current) e.next = "The new password must be different.";
        if (confirm !== next) e.confirm = "Passwords do not match.";
        return e;
    }, [current, next, confirm]);

    async function onChangePassword(e: React.FormEvent) {
        e.preventDefault();
        setSubmitted(true);
        setPwNotice(null);
        if (errors.current || errors.next || errors.confirm) return;

        setSaving(true);
        try {
            // TODO: replace with the real Better Auth call, for example:
            // const { error } = await authClient.changePassword({
            //   currentPassword: current,
            //   newPassword: next,
            //   revokeOtherSessions: signOutOthers,
            // });
            // if (error) throw new Error(error.message);
            await simulateRequest();

            setPwNotice({ tone: "success", text: "Password updated." });
            setCurrent("");
            setNext("");
            setConfirm("");
            setSubmitted(false);
            if (signOutOthers) setSessions((rows) => rows.filter((r) => r.current));
        } catch (err) {
            setPwNotice({ tone: "danger", text: err instanceof Error ? err.message : "Could not update the password." });
        } finally {
            setSaving(false);
        }
    }

    /* ---------- sessions ---------- */
    const [sessions, setSessions] = useState(INITIAL_SESSIONS);
    const [sessionNotice, setSessionNotice] = useState<string | null>(null);
    const others = sessions.filter((r) => !r.current);

    function revoke(row: SessionRow) {
        // TODO: await authClient.revokeSession({ token: row.token })
        setSessions((rows) => rows.filter((r) => r.id !== row.id));
        setSessionNotice(`Signed out ${row.device} (${row.browser}).`);
    }

    function revokeAllOthers() {
        if (!window.confirm(`Sign out ${others.length} other device(s)?`)) return;
        // TODO: await authClient.revokeOtherSessions()
        setSessions((rows) => rows.filter((r) => r.current));
        setSessionNotice("Signed out all other devices.");
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <PageHeader title="Security" description="Change your password and manage where you are signed in." />

            {/* Change password */}
            <form onSubmit={onChangePassword} noValidate>
                <SettingsCard
                    title="Change password"
                    description="Pick a password you do not use anywhere else."
                    footer={
                        <>
                            <Button
                                type="button"
                                tone="secondary"
                                variant="outline"
                                onClick={() => {
                                    setCurrent(""); setNext(""); setConfirm(""); setSubmitted(false); setPwNotice(null);
                                }}
                            >
                                Reset
                            </Button>
                            <Button action="update" loading={saving}>Update password</Button>
                        </>
                    }
                >
                    <div className="space-y-5">
                        {pwNotice && <Notice tone={pwNotice.tone} onDismiss={() => setPwNotice(null)}>{pwNotice.text}</Notice>}

                        <Field label="Current password" type="password" value={current} onChange={setCurrent}
                            autoComplete="current-password" error={submitted ? errors.current : undefined} />

                        <div>
                            <Field label="New password" type="password" value={next} onChange={setNext}
                                autoComplete="new-password" error={submitted ? errors.next : undefined}
                                hint={`At least ${MIN_LENGTH} characters. A mix of letters, numbers and symbols is stronger.`} />
                            {next && (
                                <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
                                    <div className="flex flex-1 gap-1.5">
                                        {[1, 2, 3, 4].map((i) => (
                                            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= s.level ? METER[s.level] : "bg-[#ebeef0]"}`} />
                                        ))}
                                    </div>
                                    <span className="w-12 text-[0.8125rem] text-[#697a8d]">{s.label}</span>
                                </div>
                            )}
                        </div>

                        <Field label="Confirm new password" type="password" value={confirm} onChange={setConfirm}
                            autoComplete="new-password" error={submitted ? errors.confirm : undefined} />

                        <Toggle
                            checked={signOutOthers}
                            onChange={setSignOutOthers}
                            label="Sign out other devices"
                            description="Recommended. Anyone using your old password is signed out."
                        />
                    </div>
                </SettingsCard>
            </form>

            {/* Sessions */}
            <SettingsCard
                title="Active sessions"
                description="Devices that are currently signed in to your account."
                footer={
                    others.length > 0 ? (
                        <Button tone="danger" variant="soft" onClick={revokeAllOthers}>
                            Sign out all other devices ({others.length})
                        </Button>
                    ) : undefined
                }
            >
                <div className="space-y-4">
                    {sessionNotice && <Notice tone="info" onDismiss={() => setSessionNotice(null)}>{sessionNotice}</Notice>}

                    <ul className="divide-y divide-[#d9dee3]">
                        {sessions.map((row) => (
                            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                                <div className="min-w-0">
                                    <p className="flex items-center gap-2 font-medium text-[#566a7f]">
                                        {row.device} · {row.browser}
                                        {row.current && <StatusBadge tone="success">This device</StatusBadge>}
                                    </p>
                                    <p className="mt-0.5 text-[0.8125rem] text-[#a1acb8]">
                                        {row.location} · {row.ip} · {row.lastActive}
                                    </p>
                                </div>
                                {!row.current && (
                                    <Button tone="danger" variant="ghost" size="sm" onClick={() => revoke(row)}
                                        aria-label={`Sign out ${row.device} ${row.browser}`}>
                                        Sign out
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </SettingsCard>
        </div>
    );
}