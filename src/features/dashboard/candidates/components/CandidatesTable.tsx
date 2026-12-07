"use client";

import { Button } from "@/src/components/common/Button";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge, type BadgeTone } from "@/src/components/tables/StatusBadge";
import { TableAvatar } from "@/src/components/tables/TableAvatar";
import { Eye, User } from "lucide-react";
import Link from "next/link";

type Candidate = {
    id: string;
    username: string;
    profilePicture: string;
    email: string;
    contactNumber: string;
    gender: string;
    position: string;
    experience: number;
    skills: string[];
    appliedDate: string;
    status: "Applied" | "Shortlisted" | "Interview" | "Rejected" | "Hired";
};


const STATUS_TONE: Record<Candidate["status"], BadgeTone> = {
    Applied: "primary",
    Rejected: "warning",
    Shortlisted: "secondary",
    Interview: "info",
    Hired: "success",
};

const columns: Column<Candidate>[] = [
    {
        key: "profilePicture",
        header: "Profile",
        value: (c) => c.profilePicture,
        cell: (c) => (
            <div className="">
                <TableAvatar src={c.profilePicture} name={c.username} />
            </div>
        ),
    },
    {
        key: "username",
        header: "Username",
        sortable: true,
        value: (c) => c.username,
        cell: (c) => (
            <div className="flex items-center gap-2">
                <div>
                    <p className="font-medium text-[#566a7f]">{c.username}</p>
                    <p className="text-[0.8125rem] text-[#a1acb8]">{c.gender}</p>
                </div>
            </div>
        ),
    },
    {
        key: "position",
        header: "Position",
        sortable: true,
        value: (c) => c.position,
    },
    // {
    //     key: "email",
    //     header: "Contact Email/Phone",
    //     sortable: true,
    //     value: (c) => c.email,
    //     cell: (c) => (
    //         <div>
    //             <p className="font-medium text-[#566a7f]">{c.email}</p>
    //             <p className="text-[0.8125rem] text-[#a1acb8]">{c.contactNumber}</p>
    //         </div>
    //     ),
    // },
    // {
    //     key: "experience",
    //     header: "Experience",
    //     sortable: true,
    //     value: (c) => c.experience,
    //     cell: (c) => `${c.experience} years`,
    // },
    // {
    //     key: "skills",
    //     header: "Skills",
    //     sortable: true,
    //     value: (c) => c.skills.join(", "),
    //     cell: (c) => (
    //         <span className="flex flex-wrap gap-1.5">
    //             {c.skills.map((skill) => (skill ? (
    //                 <span key={skill} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700">
    //                     {skill}
    //                 </span>
    //             ) : null))}
    //         </span>
    //     ),
    // },
    {
        key: "appliedDate",
        header: "Applied Date",
        value: (c) => c.appliedDate,
        cell: (c) => {
            const date = new Date(c.appliedDate);

            return Number.isNaN(date.getTime())
                ? "N/A"
                : date.toLocaleDateString("en-GB");
        },
    },
    {
        key: "status",
        header: "Status",
        sortable: true,
        value: (c) => c.status,
        cell: (c) => <StatusBadge tone={STATUS_TONE[c.status]}>{c.status}</StatusBadge>,
    },
    {
        key: "actions",
        header: "Actions",
        cell: (c) => (
            <div className="flex items-center  gap-2">
                <Link
                    href={`/candidates/${c.id}/cv`}
                    className={"flex items-center gap-1 rounded-md px-2 py-1 text-sm transition-colors bg-[#f5f5f9] text-[#566a7f] hover:bg-[#e0e0e0]"}
                >
                    View CV <Eye className="h-4 w-4" />
                </Link>

                <Link
                    href={`/candidates/${c.id}`}
                    className={"flex items-center gap-1 rounded-md px-2 py-1 text-sm transition-colors bg-[#696cff] text-white hover:bg-[#5f61e6]"}
                >
                    Profile <User className="h-4 w-4" />
                </Link>
            </div>
        ),
    }

]

export default function CandidatesTable({ candidates }: { candidates: Candidate[] }) {

    return (
        <DataTable
            title="Candidates List"
            columns={columns}
            rowKey={(c) => c.id}
            data={candidates}
            emptyTitle="No Candidates yet"
            emptyDescription="Create your first posting with Add job."
        />
    )
}