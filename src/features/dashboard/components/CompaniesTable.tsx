"use client";

import { useMemo, useState } from "react";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge, type BadgeTone } from "@/src/components/tables/StatusBadge";
import { Button } from "@/src/components/common/Button";

export type CompanySize = "1-10" | "11-50" | "51-200" | "201-500" | "500+";
export type CompanyStatus = "verified" | "pending" | "suspended";

export type Company = {
    id: string;
    name: string;
    email: string;
    website: string;
    industry: string;
    location: string;
    size: CompanySize;
    openJobs: number;
    totalApplicants: number;
    status: CompanyStatus;
    createdAt: Date;
};

const STATUS_TONE: Record<CompanyStatus, BadgeTone> = {
    verified: "success",
    pending: "warning",
    suspended: "secondary",
};

const STATUS_LABEL: Record<CompanyStatus, string> = {
    verified: "Verified",
    pending: "Pending",
    suspended: "Suspended",
};

// Lets the Size column sort by number of employees instead of alphabetically
const SIZE_ORDER: Record<CompanySize, number> = {
    "1-10": 1,
    "11-50": 2,
    "51-200": 3,
    "201-500": 4,
    "500+": 5,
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

const columns: Column<Company>[] = [
    {
        key: "name",
        header: "Company",
        sortable: true,
        value: (c) => `${c.name} ${c.email} ${c.website}`,
        cell: (c) => (
            <div className="flex items-center gap-3">
                {/* Square logo placeholder. Swap for <img src={logoUrl}> when you have logos. */}
                <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[0.8125rem] font-semibold ${logoTone(c.id)}`}
                    aria-hidden
                >
                    {initials(c.name)}
                </span>
                <div className="min-w-0">
                    <p className="truncate font-medium text-[#566a7f]">{c.name}</p>
                    <p className="truncate text-[0.8125rem] text-[#a1acb8]">{c.website}</p>
                </div>
            </div>
        ),
    },
    { key: "industry", header: "Industry", sortable: true, value: (c) => c.industry },
    { key: "location", header: "Location", sortable: true, value: (c) => c.location },
    {
        key: "size",
        header: "Size",
        sortable: true,
        value: (c) => SIZE_ORDER[c.size],
        cell: (c) => `${c.size} staff`,
    },
    {
        key: "openJobs",
        header: "Open jobs",
        sortable: true,
        align: "right",
        value: (c) => c.openJobs,
        cell: (c) => <span className="font-medium text-[#566a7f]">{c.openJobs}</span>,
    },
    { key: "totalApplicants", header: "Applicants", sortable: true, align: "right", value: (c) => c.totalApplicants },
    {
        key: "status",
        header: "Status",
        sortable: true,
        value: (c) => STATUS_LABEL[c.status],
        cell: (c) => <StatusBadge tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</StatusBadge>,
    },
    { key: "createdAt", header: "Joined", sortable: true, value: (c) => c.createdAt, cell: (c) => fmt(c.createdAt) },
];

export function CompaniesTable({ companies }: { companies: Company[] }) {
    const [status, setStatus] = useState<"all" | CompanyStatus>("all");

    const data = useMemo(
        () => (status === "all" ? companies : companies.filter((c) => c.status === status)),
        [companies, status],
    );

    // Handlers live in this client component, so a server page can render it safely.
    const onAdd = () => console.log("add company");
    const onEdit = (c: Company) => console.log("edit", c.id);
    const onDelete = (c: Company) => {
        if (window.confirm(`Delete ${c.name}?`)) console.log("delete", c.id);
    };

    return (
        <DataTable
            title="Companies"
            columns={columns}
            data={data}
            rowKey={(c) => c.id}
            selectable
            searchPlaceholder="Search company, industry"
            toolbar={
                <>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as "all" | CompanyStatus)}
                        aria-label="Filter by status"
                        className="h-10 rounded-md border border-[#d9dee3] bg-white px-3 text-[0.9375rem] text-[#697a8d] focus:border-[#696cff] focus:outline-none"
                    >
                        <option value="all">All statuses</option>
                        <option value="verified">Verified</option>
                        <option value="pending">Pending</option>
                        <option value="suspended">Suspended</option>
                    </select>
                    <Button onClick={onAdd}>Add company</Button>
                </>
            }
            rowActions={(c) => (
                <div className="flex justify-end gap-1">
                    <Button action="edit" iconOnly size="sm" variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => onEdit(c)} />
                    <Button action="delete" iconOnly size="sm" variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => onDelete(c)} />
                </div>
            )}
            emptyTitle="No companies found"
            emptyDescription="Try another status or search term."
        />
    );
}