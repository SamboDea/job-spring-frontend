"use client";

import { useMemo, useState } from "react";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge } from "@/src/components/tables/StatusBadge";
import { Button } from "@/src/components/common/Button";
import StatCard from "@/src/components/dashboard/StatCard";
import { Briefcase, CalendarDays, Users } from "lucide-react";

export type PendingCompany = {
    id: string;
    name: string;
    email: string;
    website: string;
    industry: string;
    location: string;
    size: string;
    hasLicense: boolean;
    submittedAt: Date;
};

const LOGO_TONES = [
    "bg-[#e7e7ff] text-[#696cff]",
    "bg-[#e8fadf] text-[#71dd37]",
    "bg-[#d7f5fc] text-[#03c3ec]",
    "bg-[#fff2d6] text-[#ffab00]",
    "bg-[#ffe0db] text-[#ff3e1d]",
];

const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const logoTone = (id: string) =>
    LOGO_TONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % LOGO_TONES.length];

const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export function PendingApprovalTable({ initial }: { initial: PendingCompany[] }) {
    const [pending, setPending] = useState(initial);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [approvedCount, setApprovedCount] = useState(0);
    const [rejectedCount, setRejectedCount] = useState(0);
    const [notice, setNotice] = useState<string | null>(null);

    const liveSelected = useMemo(
        () => selectedIds.filter((id) => pending.some((c) => c.id === id)),
        [selectedIds, pending],
    );

    function resolve(ids: string[], decision: "approved" | "rejected", label: string) {
        setPending((p) => p.filter((c) => !ids.includes(c.id)));
        if (decision === "approved") setApprovedCount((n) => n + ids.length);
        else setRejectedCount((n) => n + ids.length);
        setNotice(`${label} ${decision}.`);
    }

    const approve = (c: PendingCompany) => resolve([c.id], "approved", c.name);

    const reject = (c: PendingCompany) => {
        if (window.confirm(`Reject ${c.name}?`)) resolve([c.id], "rejected", c.name);
    };

    const approveSelected = () =>
        resolve(liveSelected, "approved", `${liveSelected.length} companies`);

    const columns: Column<PendingCompany>[] = [
        {
            key: "name",
            header: "Company",
            sortable: true,
            value: (c) => `${c.name} ${c.email} ${c.website}`,
            cell: (c) => (
                <div className="flex items-center gap-3">
                    <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[0.8125rem] font-semibold ${logoTone(c.id)}`}
                        aria-hidden
                    >
                        {initials(c.name)}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate font-medium text-[#566a7f]">{c.name}</p>
                        <p className="truncate text-[0.8125rem] text-[#a1acb8]">{c.email}</p>
                    </div>
                </div>
            ),
        },
        { key: "industry", header: "Industry", sortable: true, value: (c) => c.industry },
        { key: "location", header: "Location", sortable: true, value: (c) => c.location },
        { key: "size", header: "Size", value: (c) => c.size, cell: (c) => `${c.size} staff` },
        {
            key: "hasLicense",
            header: "License",
            sortable: true,
            value: (c) => (c.hasLicense ? "uploaded" : "missing"),
            cell: (c) => (
                <StatusBadge tone={c.hasLicense ? "success" : "danger"}>
                    {c.hasLicense ? "Uploaded" : "Missing"}
                </StatusBadge>
            ),
        },
        {
            key: "submittedAt",
            header: "Submitted",
            sortable: true,
            value: (c) => c.submittedAt,
            cell: (c) => fmt(c.submittedAt),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
                <StatCard
                    icon={Briefcase}
                    label="Open Vacancies"
                    value={24}
                    caption="Jobs currently recruiting"
                    variant="cyan"
                />
                <StatCard
                    icon={Users}
                    label="Total Applicants"
                    value={182}
                    caption="Applications received"
                    variant="green"
                />
                <StatCard
                    icon={CalendarDays}
                    label="Interviews Scheduled"
                    value={18}
                    caption="Upcoming interviews"
                    variant="red"
                />
            </div>

            {/* Result message */}
            {notice && (
                <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-between rounded-md bg-[#e7e7ff] px-4 py-3 text-[0.9375rem] text-[#696cff]"
                >
                    <span>{notice}</span>
                    <button
                        type="button"
                        onClick={() => setNotice(null)}
                        aria-label="Dismiss message"
                        className="ml-4 rounded px-2 text-[1.125rem] leading-none hover:bg-[#696cff]/10"
                    >
                        ×
                    </button>
                </div>
            )}

            <DataTable
                title="Pending approval"
                columns={columns}
                data={pending}
                rowKey={(c) => c.id}
                selectable
                onSelectionChange={(rows) => setSelectedIds(rows.map((r) => r.id))}
                searchPlaceholder="Search company, email"
                toolbar={
                    liveSelected.length > 0 ? (
                        <Button tone="success" onClick={approveSelected}>
                            Approve selected ({liveSelected.length})
                        </Button>
                    ) : undefined
                }
                rowActions={(c) => (
                    <div className="flex justify-end gap-2">
                        <Button tone="success" variant="soft" size="sm" onClick={() => approve(c)} aria-label={`Approve ${c.name}`}>
                            Approve
                        </Button>
                        <Button tone="danger" variant="soft" size="sm" onClick={() => reject(c)} aria-label={`Reject ${c.name}`}>
                            Reject
                        </Button>
                    </div>
                )}
                emptyTitle="All caught up"
                emptyDescription="No companies are waiting for approval."
            />
        </div>
    );
}