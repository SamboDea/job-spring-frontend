"use client";

import { JobsTable } from "@/src/features/dashboard/jobs/components/JobsTable";


const jobs = [
    { id: "1", title: "Frontend Developer", company: "Kilo IT", location: "Phnom Penh", status: "open", applicants: 24, postedAt: new Date("2026-11-10") },
    { id: "2", title: "Backend Developer (Spring Boot)", company: "Smart Axiata", location: "Phnom Penh", status: "open", applicants: 18, postedAt: new Date("2026-11-08") },
    { id: "3", title: "UI/UX Designer", company: "Wing Bank", location: "Phnom Penh", status: "draft", applicants: 0, postedAt: new Date("2026-11-07") },
    { id: "4", title: "Mobile Developer (Flutter)", company: "ABA Bank", location: "Phnom Penh", status: "open", applicants: 31, postedAt: new Date("2026-11-05") },
    { id: "5", title: "QA Engineer", company: "Nham24", location: "Siem Reap", status: "closed", applicants: 12, postedAt: new Date("2026-10-28") },
    { id: "6", title: "DevOps Engineer", company: "Cellcard", location: "Phnom Penh", status: "open", applicants: 9, postedAt: new Date("2026-10-25") },
    { id: "7", title: "Data Analyst", company: "ACLEDA Bank", location: "Phnom Penh", status: "open", applicants: 15, postedAt: new Date("2026-10-22") },
    { id: "8", title: "Laravel Developer", company: "NTTI", location: "Phnom Penh", status: "closed", applicants: 40, postedAt: new Date("2026-10-18") },
    { id: "9", title: "Project Manager", company: "Pathmazing", location: "Phnom Penh", status: "draft", applicants: 0, postedAt: new Date("2026-10-15") },
    { id: "10", title: "Social Media Specialist", company: "Khmer24", location: "Battambang", status: "open", applicants: 7, postedAt: new Date("2026-10-12") },
    { id: "11", title: "Full-Stack Developer", company: "JobSpring", location: "Remote", status: "open", applicants: 52, postedAt: new Date("2026-10-09") },
    { id: "12", title: "IT Support", company: "Prince Bank", location: "Phnom Penh", status: "closed", applicants: 21, postedAt: new Date("2026-10-02") },
] as const;

export default function Jobs() {
    return (
        <main className="min-h-screen bg-[#f5f5f9]">
            <JobsTable jobs={[...jobs] as any} />
        </main>
    )
}