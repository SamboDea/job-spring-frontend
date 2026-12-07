" use client";
import { UsersTable, type AppUser } from "@/src/features/dashboard/components/UsersTable";

const users: AppUser[] = [
    { id: "u1", name: "Sambo Dea", email: "sambo@jobspring.com", role: "admin", status: "active", emailVerified: true, lastLogin: new Date("2026-11-16"), createdAt: new Date("2026-01-12") },
    { id: "u2", name: "Sophea Chan", email: "sophea@jobspring.com", role: "admin", status: "active", emailVerified: true, lastLogin: new Date("2026-11-15"), createdAt: new Date("2026-02-03") },
    { id: "u3", name: "Kilo IT Recruitment", email: "hr@kiloit.com", role: "company", status: "active", emailVerified: true, lastLogin: new Date("2026-11-14"), createdAt: new Date("2026-03-18") },
    { id: "u4", name: "Smart Axiata HR", email: "careers@smart.com.kh", role: "company", status: "active", emailVerified: true, lastLogin: new Date("2026-11-13"), createdAt: new Date("2026-03-22") },
    { id: "u5", name: "Wing Bank Talent", email: "talent@wingbank.com.kh", role: "company", status: "pending", emailVerified: false, lastLogin: null, createdAt: new Date("2026-11-10") },
    { id: "u6", name: "ABA Hiring Team", email: "jobs@ababank.com", role: "company", status: "active", emailVerified: true, lastLogin: new Date("2026-11-12"), createdAt: new Date("2026-04-05") },
    { id: "u7", name: "Vannak Sok", email: "vannak@jobspring.com", role: "admin", status: "banned", emailVerified: true, lastLogin: new Date("2026-09-30"), createdAt: new Date("2026-05-14") },
    { id: "u8", name: "Cellcard Careers", email: "careers@cellcard.com.kh", role: "company", status: "active", emailVerified: true, lastLogin: new Date("2026-11-09"), createdAt: new Date("2026-05-27") },
    { id: "u9", name: "Pathmazing HR", email: "hr@pathmazing.com", role: "company", status: "pending", emailVerified: false, lastLogin: null, createdAt: new Date("2026-11-11") },
    { id: "u10", name: "Rithy Lim", email: "rithy@jobspring.com", role: "admin", status: "active", emailVerified: true, lastLogin: new Date("2026-11-08"), createdAt: new Date("2026-06-09") },
    { id: "u11", name: "Nham24 Recruiter", email: "recruit@nham24.com", role: "company", status: "active", emailVerified: true, lastLogin: new Date("2026-11-01"), createdAt: new Date("2026-07-02") },
    { id: "u12", name: "Khmer24 Jobs", email: "jobs@khmer24.com", role: "company", status: "banned", emailVerified: true, lastLogin: new Date("2026-10-04"), createdAt: new Date("2026-07-19") },
];

export default function UsersPage() {
    return (
        <main className="min-h-screen bg-[#f5f5f9]">
            <UsersTable users={users} />
        </main>
    );
}