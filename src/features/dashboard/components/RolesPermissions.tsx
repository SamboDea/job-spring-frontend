"use client";

import { useMemo, useState } from "react";
import { Button } from "@/src/components/common/Button";
import { Notice, PageHeader, cardCls, simulateRequest } from "@/src/features/dashboard/components/SettingUI";

type RoleKey = "admin" | "company" | "candidate";

const ROLES: { key: RoleKey; label: string; description: string }[] = [
    { key: "admin", label: "Admin", description: "Full access. Cannot be changed." },
    { key: "company", label: "Company", description: "Employers who post jobs." },
    { key: "candidate", label: "Job seeker", description: "People who apply for jobs." },
];

const GROUPS: { name: string; items: { id: string; label: string; hint: string }[] }[] = [
    {
        name: "Users",
        items: [
            { id: "users.view", label: "View users", hint: "See the users list." },
            { id: "users.edit", label: "Edit users", hint: "Change names, roles and status." },
            { id: "users.delete", label: "Delete or ban users", hint: "Remove or block accounts." },
        ],
    },
    {
        name: "Companies",
        items: [
            { id: "companies.view", label: "View companies", hint: "See the companies list." },
            { id: "companies.approve", label: "Approve companies", hint: "Verify or reject pending companies." },
        ],
    },
    {
        name: "Jobs",
        items: [
            { id: "jobs.view", label: "Browse jobs", hint: "See published job postings." },
            { id: "jobs.create", label: "Post jobs", hint: "Create new job postings." },
            { id: "jobs.edit", label: "Edit own jobs", hint: "Change or close their own postings." },
            { id: "jobs.delete", label: "Delete any job", hint: "Remove postings from any company." },
        ],
    },
    {
        name: "Applications",
        items: [
            { id: "applications.apply", label: "Apply to jobs", hint: "Send applications and upload a CV." },
            { id: "applications.view", label: "View applications", hint: "Their own or received applications." },
            { id: "applications.manage", label: "Manage applicants", hint: "Shortlist, interview or reject applicants." },
        ],
    },
    {
        name: "Reports & settings",
        items: [
            { id: "reports.view", label: "View reports", hint: "Open analytics pages." },
            { id: "reports.export", label: "Export reports", hint: "Download CSV files." },
            { id: "settings.manage", label: "Manage site settings", hint: "General settings and roles." },
        ],
    },
];

const ALL_IDS = GROUPS.flatMap((g) => g.items.map((i) => i.id));

type Matrix = Record<RoleKey, string[]>;

const INITIAL: Matrix = {
    admin: ALL_IDS,
    company: ["jobs.view", "jobs.create", "jobs.edit", "applications.view", "applications.manage", "reports.view"],
    candidate: ["jobs.view", "applications.apply", "applications.view"],
};

const signature = (m: Matrix) =>
    ROLES.map((r) => [...m[r.key]].sort().join(",")).join("|");

export function RolesPermissions() {
    const [saved, setSaved] = useState<Matrix>(INITIAL);
    const [matrix, setMatrix] = useState<Matrix>(INITIAL);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);

    const dirty = useMemo(() => signature(matrix) !== signature(saved), [matrix, saved]);

    function toggle(role: RoleKey, id: string) {
        if (role === "admin") return; // keep at least one role with full access
        setNotice(null);
        setMatrix((m) => ({
            ...m,
            [role]: m[role].includes(id) ? m[role].filter((x) => x !== id) : [...m[role], id],
        }));
    }

    async function onSave() {
        setSaving(true);
        try {
            // TODO: send `matrix` to your server action / API and store it in the database.
            await simulateRequest();
            setSaved(matrix);
            setNotice("Permissions saved. They apply to everyone with that role.");
        } finally {
            setSaving(false);
        }
    }

    function onReset() {
        setMatrix(saved);
        setNotice(null);
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <PageHeader title="Roles & Permissions" description="Choose what each role is allowed to do." />

            {notice && <Notice tone="success" onDismiss={() => setNotice(null)}>{notice}</Notice>}

            <section className={`${cardCls} overflow-hidden`}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-[0.9375rem] text-[#697a8d]">
                        <thead>
                            <tr className="border-b border-[#d9dee3] bg-[#f5f5f9]/60">
                                <th scope="col" className="px-6 py-4 text-left text-[0.8125rem] font-medium uppercase tracking-[1px] text-[#566a7f]">
                                    Permission
                                </th>
                                {ROLES.map((r) => (
                                    <th key={r.key} scope="col" className="w-36 px-4 py-4 text-center">
                                        <p className="text-[0.8125rem] font-medium uppercase tracking-[1px] text-[#566a7f]">{r.label}</p>
                                        <p className="mt-0.5 text-[0.75rem] font-normal normal-case tracking-normal text-[#a1acb8]">
                                            {matrix[r.key].length} of {ALL_IDS.length}
                                        </p>
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {GROUPS.map((g) => (
                                <GroupRows key={g.name} group={g} matrix={matrix} onToggle={toggle} />
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#d9dee3] px-6 py-4">
                    <span className="mr-auto text-[0.875rem] text-[#a1acb8]">
                        {dirty ? "You have unsaved changes." : "The Admin role always has every permission, so you cannot lock yourself out."}
                    </span>
                    <Button type="button" tone="secondary" variant="outline" onClick={onReset} disabled={!dirty || saving}>
                        Reset
                    </Button>
                    <Button action="submit" type="button" loading={saving} disabled={!dirty} onClick={onSave}>
                        Save permissions
                    </Button>
                </div>
            </section>
        </div>
    );
}

function GroupRows({
    group,
    matrix,
    onToggle,
}: {
    group: (typeof GROUPS)[number];
    matrix: Matrix;
    onToggle: (role: RoleKey, id: string) => void;
}) {
    return (
        <>
            <tr className="bg-[#f5f5f9]">
                <th colSpan={ROLES.length + 1} scope="colgroup"
                    className="px-6 py-2.5 text-left text-[0.75rem] font-semibold uppercase tracking-[1px] text-[#8592a3]">
                    {group.name}
                </th>
            </tr>
            {group.items.map((item) => (
                <tr key={item.id} className="border-b border-[#d9dee3] last:border-0 hover:bg-[#f5f5f9]/60">
                    <th scope="row" className="px-6 py-3.5 text-left font-normal">
                        <p className="font-medium text-[#566a7f]">{item.label}</p>
                        <p className="text-[0.8125rem] text-[#a1acb8]">{item.hint}</p>
                    </th>
                    {ROLES.map((r) => {
                        const checked = matrix[r.key].includes(item.id);
                        const locked = r.key === "admin";
                        return (
                            <td key={r.key} className="px-4 py-3.5 text-center">
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={locked}
                                    onChange={() => onToggle(r.key, item.id)}
                                    aria-label={`${r.label}: ${item.label}`}
                                    title={locked ? "Admin always has full access" : undefined}
                                    className="h-[18px] w-[18px] cursor-pointer rounded border-[#d9dee3] accent-[#696cff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff] disabled:cursor-not-allowed disabled:opacity-60"
                                />
                            </td>
                        );
                    })}
                </tr>
            ))}
        </>
    );
}