"use client";

import { useMemo, useState } from "react";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge, type BadgeTone } from "@/src/components/tables/StatusBadge";
import { Button } from "@/src/components/common/Button";

export type SeekerStatus = "open" | "interviewing" | "employed";

export type JobSeeker = {
    id: string;
    name: string;
    email: string;
    title: string;            // desired position
    location: string;
    skills: string[];
    experienceYears: number;
    status: SeekerStatus;
    profileCompletion: number; // 0-100
    applications: number;
    createdAt: Date;
};

const STATUS_LABEL: Record<SeekerStatus, string> = {
    open: "Open to work",
    interviewing: "Interviewing",
    employed: "Employed",
};

const STATUS_TONE: Record<SeekerStatus, BadgeTone> = {
    open: "success",
    interviewing: "info",
    employed: "secondary",
};

const AVATAR_TONES = [
    "bg-[#e7e7ff] text-[#696cff]",
    "bg-[#e8fadf] text-[#71dd37]",
    "bg-[#d7f5fc] text-[#03c3ec]",
    "bg-[#fff2d6] text-[#ffab00]",
    "bg-[#ffe0db] text-[#ff3e1d]",
];

const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const avatarTone = (id: string) =>
    AVATAR_TONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];

const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

function Progress({ value }: { value: number }) {
    const tone = value >= 80 ? "bg-[#71dd37]" : value >= 50 ? "bg-[#696cff]" : "bg-[#ffab00]";
    return (
        <div className="flex items-center gap-3">
            <div
                className="h-1.5 w-24 overflow-hidden rounded-full bg-[#ebeef0]"
                role="progressbar"
                aria-valuenow={value}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Profile completion"
            >
                <div className={`h-full rounded-full ${tone}`} style={{ width: `${value}%` }} />
            </div>
            <span className="w-9 text-[0.8125rem] text-[#566a7f]">{value}%</span>
        </div>
    );
}

const columns: Column<JobSeeker>[] = [
    {
        key: "name",
        header: "Job seeker",
        sortable: true,
        value: (s) => `${s.name} ${s.email}`,
        cell: (s) => (
            <div className="flex items-center gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold ${avatarTone(s.id)}`}
                    aria-hidden
                >
                    {initials(s.name)}
                </span>
                <div className="min-w-0">
                    <p className="truncate font-medium text-[#566a7f]">{s.name}</p>
                    <p className="truncate text-[0.8125rem] text-[#a1acb8]">{s.email}</p>
                </div>
            </div>
        ),
    },
    { key: "title", header: "Position", sortable: true, value: (s) => s.title },
    { key: "location", header: "Location", sortable: true, value: (s) => s.location },
    {
        key: "skills",
        header: "Skills",
        value: (s) => s.skills.join(" "),
        cell: (s) => (
            <div className="flex flex-wrap gap-1.5">
                {s.skills.slice(0, 3).map((k) => (
                    <span key={k} className="rounded-md bg-[#f5f5f9] px-2 py-0.5 text-[0.75rem] font-medium text-[#566a7f]">
                        {k}
                    </span>
                ))}
                {s.skills.length > 3 && (
                    <span className="px-1 text-[0.75rem] text-[#a1acb8]">+{s.skills.length - 3}</span>
                )}
            </div>
        ),
    },
    {
        key: "experienceYears",
        header: "Exp.",
        sortable: true,
        align: "right",
        value: (s) => s.experienceYears,
        cell: (s) => (s.experienceYears === 0 ? "Fresh" : `${s.experienceYears} yr${s.experienceYears > 1 ? "s" : ""}`),
    },
    {
        key: "status",
        header: "Status",
        sortable: true,
        value: (s) => STATUS_LABEL[s.status],
        cell: (s) => <StatusBadge tone={STATUS_TONE[s.status]}>{STATUS_LABEL[s.status]}</StatusBadge>,
    },
    {
        key: "profileCompletion",
        header: "Profile",
        sortable: true,
        value: (s) => s.profileCompletion,
        cell: (s) => <Progress value={s.profileCompletion} />,
    },
    { key: "applications", header: "Applied", sortable: true, align: "right", value: (s) => s.applications },
    { key: "createdAt", header: "Joined", sortable: true, value: (s) => s.createdAt, cell: (s) => fmt(s.createdAt) },
];

export function JobSeekersTable({ seekers }: { seekers: JobSeeker[] }) {
    const [status, setStatus] = useState<"all" | SeekerStatus>("all");

    const data = useMemo(
        () => (status === "all" ? seekers : seekers.filter((s) => s.status === status)),
        [seekers, status],
    );

    // Handlers live in this client component, so a server page can render it safely.
    const onEdit = (s: JobSeeker) => console.log("edit", s.id);
    const onDelete = (s: JobSeeker) => {
        if (window.confirm(`Delete ${s.name}?`)) console.log("delete", s.id);
    };

    return (
        <DataTable
            title="Job seekers"
            columns={columns}
            data={data}
            rowKey={(s) => s.id}
            selectable
            searchPlaceholder="Search name, email, skill"
            toolbar={
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "all" | SeekerStatus)}
                    aria-label="Filter by status"
                    className="h-10 rounded-md border border-[#d9dee3] bg-white px-3 text-[0.9375rem] text-[#697a8d] focus:border-[#696cff] focus:outline-none"
                >
                    <option value="all">All statuses</option>
                    <option value="open">Open to work</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="employed">Employed</option>
                </select>
            }
            rowActions={(s) => (
                <div className="flex justify-end gap-1">
                    <Button action="edit" iconOnly size="sm" variant="ghost" aria-label={`Edit ${s.name}`} onClick={() => onEdit(s)} />
                    <Button action="delete" iconOnly size="sm" variant="ghost" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s)} />
                </div>
            )}
            emptyTitle="No job seekers found"
            emptyDescription="Try another status or search term."
        />
    );
}