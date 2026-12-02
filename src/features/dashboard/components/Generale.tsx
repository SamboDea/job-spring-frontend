"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/src/components/common/Button";
import {
    Field, Notice, PageHeader, SettingsCard, Toggle, inputCls, simulateRequest,
} from "@/src/features/dashboard/components/SettingUI";

type General = {
    siteName: string;
    supportEmail: string;
    language: "en" | "km";
    timezone: string;
    allowCompanySignup: boolean;
    requireApproval: boolean;
    maintenanceMode: boolean;
};

const INITIAL: General = {
    siteName: "JobSpring",
    supportEmail: "support@jobspring.com",
    language: "en",
    timezone: "Asia/Phnom_Penh",
    allowCompanySignup: true,
    requireApproval: true,
    maintenanceMode: false,
};

const MAX_LOGO_BYTES = 1024 * 1024;
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function GeneralSettings() {
    const [saved, setSaved] = useState<General>(INITIAL);
    const [form, setForm] = useState<General>(INITIAL);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);

    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [logoError, setLogoError] = useState<string | null>(null);

    const set = <K extends keyof General>(key: K, value: General[K]) =>
        setForm((f) => ({ ...f, [key]: value }));

    const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved) || logoUrl !== null, [form, saved, logoUrl]);

    const errors = {
        siteName: form.siteName.trim() ? undefined : "Enter a site name.",
        supportEmail: emailOk(form.supportEmail) ? undefined : "Enter a valid email address.",
    };

    // free the preview URL when it changes or the page closes
    useEffect(() => () => { if (logoUrl) URL.revokeObjectURL(logoUrl); }, [logoUrl]);

    function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type)) {
            setLogoError("Use a PNG, JPG, WebP or SVG image.");
            return;
        }
        if (file.size > MAX_LOGO_BYTES) {
            setLogoError("The logo must be 1 MB or smaller.");
            return;
        }
        setLogoError(null);
        setLogoUrl(URL.createObjectURL(file));
    }

    async function onSave(e: React.FormEvent) {
        e.preventDefault();
        setSubmitted(true);
        setNotice(null);
        if (errors.siteName || errors.supportEmail) return;

        setSaving(true);
        try {
            // TODO: send `form` (and the logo file) to your server action / API.
            await simulateRequest();
            setSaved(form);
            setNotice("Settings saved.");
            setSubmitted(false);
        } finally {
            setSaving(false);
        }
    }

    function onReset() {
        setForm(saved);
        setLogoUrl(null);
        setLogoError(null);
        setSubmitted(false);
        setNotice(null);
    }

    return (
        <form onSubmit={onSave} noValidate className="mx-auto max-w-3xl space-y-6">
            <PageHeader title="General" description="Site details and how people can sign up." />

            {notice && <Notice tone="success" onDismiss={() => setNotice(null)}>{notice}</Notice>}

            <SettingsCard title="Site details">
                <div className="space-y-5">
                    <div className="flex items-center gap-5">
                        {logoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={logoUrl} alt="New logo preview" className="h-16 w-16 rounded-md border border-[#d9dee3] object-contain p-1" />
                        ) : (
                            <span className="flex h-16 w-16 items-center justify-center rounded-md bg-[#e7e7ff] text-[1.25rem] font-semibold text-[#696cff]" aria-hidden>
                                {form.siteName.trim().slice(0, 2).toUpperCase() || "JS"}
                            </span>
                        )}
                        <div>
                            <label className="inline-flex h-9 cursor-pointer items-center rounded-md bg-[#e7e7ff] px-4 text-[0.8125rem] font-medium text-[#696cff] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#696cff] hover:bg-[#696cff] hover:text-white">
                                Upload logo
                                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onLogo} className="sr-only" />
                            </label>
                            <p className={`mt-1.5 text-[0.8125rem] ${logoError ? "text-[#ff3e1d]" : "text-[#a1acb8]"}`}>
                                {logoError ?? "PNG, JPG, WebP or SVG. Max 1 MB."}
                            </p>
                        </div>
                    </div>

                    <Field label="Site name" value={form.siteName} onChange={(v) => set("siteName", v)}
                        error={submitted ? errors.siteName : undefined} />
                    <Field label="Support email" type="email" value={form.supportEmail} onChange={(v) => set("supportEmail", v)}
                        autoComplete="email" error={submitted ? errors.supportEmail : undefined}
                        hint="Shown to users in emails and on the contact page." />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="lang" className="mb-1.5 block text-[0.8125rem] font-medium text-[#566a7f]">Default language</label>
                            <select id="lang" value={form.language} onChange={(e) => set("language", e.target.value as General["language"])} className={inputCls}>
                                <option value="en">English</option>
                                <option value="km">ខ្មែរ (Khmer)</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="tz" className="mb-1.5 block text-[0.8125rem] font-medium text-[#566a7f]">Time zone</label>
                            <select id="tz" value={form.timezone} onChange={(e) => set("timezone", e.target.value)} className={inputCls}>
                                <option value="Asia/Phnom_Penh">Phnom Penh (UTC+7)</option>
                                <option value="Asia/Bangkok">Bangkok (UTC+7)</option>
                                <option value="Asia/Singapore">Singapore (UTC+8)</option>
                                <option value="UTC">UTC</option>
                            </select>
                        </div>
                    </div>
                </div>
            </SettingsCard>

            <SettingsCard title="Registration" description="Control who can join the platform.">
                <div className="divide-y divide-[#d9dee3]">
                    <Toggle checked={form.allowCompanySignup} onChange={(v) => set("allowCompanySignup", v)}
                        label="Allow company sign-ups"
                        description="When off, new companies cannot register. Job seekers are not affected." />
                    <Toggle checked={form.requireApproval} onChange={(v) => set("requireApproval", v)}
                        label="Require admin approval for companies"
                        description="New companies appear in Pending approval until you verify them." />
                </div>
            </SettingsCard>

            <SettingsCard title="Maintenance" description="Use this while you update the platform.">
                <div className="space-y-4">
                    <Toggle checked={form.maintenanceMode} onChange={(v) => set("maintenanceMode", v)}
                        label="Maintenance mode"
                        description="Visitors see a maintenance page. Admins can still sign in." />
                    {form.maintenanceMode && (
                        <Notice tone="warning">
                            Maintenance mode is on. Job seekers and companies cannot use the site after you save.
                        </Notice>
                    )}
                </div>
            </SettingsCard>

            <div className="flex flex-wrap items-center justify-end gap-3">
                {dirty && <span className="mr-auto text-[0.875rem] text-[#a1acb8]">You have unsaved changes.</span>}
                <Button type="button" tone="secondary" variant="outline" onClick={onReset} disabled={!dirty || saving}>
                    Reset
                </Button>
                <Button action="submit" loading={saving} disabled={!dirty}>Save changes</Button>
            </div>
        </form>
    );
}