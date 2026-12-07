"use client";

import { Button } from "@/src/components/common/Button";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge, type BadgeTone } from "@/src/components/tables/StatusBadge";
import Link from "next/link";

type Job = {
    id: string;
    title: string;
    company: string;
    location: string;
    status: "open" | "draft" | "closed";
    applicants: number;
    postedAt: Date;
};

const STATUS_TONE: Record<Job["status"], BadgeTone> = {
    open: "success",
    draft: "warning",
    closed: "secondary",
};

const columns: Column<Job>[] = [
    {
        key: "title",
        header: "Job",
        sortable: true,
        value: (j) => j.title,
        cell: (j) => (
            <div>
                <p className="font-medium text-[#566a7f]">{j.title}</p>
                <p className="text-[0.8125rem] text-[#a1acb8]">{j.company}</p>
            </div>
        ),
    },
    { key: "location", header: "Location", sortable: true, value: (j) => j.location },
    { key: "applicants", header: "Applicants", sortable: true, align: "center", value: (j) => j.applicants },
    {
        key: "postedAt",
        header: "Posted",
        sortable: true,
        value: (j) => j.postedAt,
        cell: (j) => j.postedAt.toLocaleDateString("en-GB"),
    },
    {
        key: "status",
        header: "Status",
        sortable: true,
        value: (j) => j.status,
        cell: (j) => <StatusBadge tone={STATUS_TONE[j.status]}>{j.status}</StatusBadge>,
    },
];

export function JobsTable({ jobs, loading }: { jobs: Job[]; loading?: boolean }) {
    const onEdit = (u: Job) => console.log("edit", u.id);
    const onDelete = (u: Job) => {
        if (window.confirm(`Delete ${u.company}?`)) console.log("delete", u.id);
    };
    return (
        <DataTable
            title="Job postings"
            columns={columns}
            data={jobs}
            rowKey={(j) => j.id}
            loading={loading}
            selectable
            onSelectionChange={(rows) => console.log("selected", rows)}
            searchPlaceholder="Search jobs"
            toolbar={
                <Link
                    href="/jobs/create"
                    className="inline-flex h-10 items-center justify-center rounded-md bg-[#696cff] px-5 text-[0.9375rem] font-medium text-white shadow-[0_2px_4px_0_rgba(105,108,255,0.4)] transition-colors hover:bg-[#5f61e6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff]"
                >
                    Add job
                </Link>
            }
            rowActions={(u) => (
                <div className="flex justify-end gap-1">
                    <Button action="edit" iconOnly size="sm" variant="ghost" aria-label={`Edit ${u.company}`} onClick={() => onEdit(u)} />
                    <Button action="delete" iconOnly size="sm" variant="ghost" aria-label={`Delete ${u.company}`} onClick={() => onDelete(u)} />
                </div>
            )}
            emptyTitle="No jobs yet"
            emptyDescription="Create your first posting with Add job."
        />
    );
}