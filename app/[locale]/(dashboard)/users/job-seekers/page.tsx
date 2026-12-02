"use client";

import { JobSeekersTable, type JobSeeker } from "@/src/features/dashboard/jobs/components/JobSeekerTable";

const seekers: JobSeeker[] = [
    { id: "s1", name: "Dara Keo", email: "dara.keo@gmail.com", title: "Frontend Developer", location: "Phnom Penh", skills: ["React", "Next.js", "TypeScript", "Tailwind"], experienceYears: 2, status: "open", profileCompletion: 92, applications: 14, createdAt: new Date("2026-08-12") },
    { id: "s2", name: "Sreyneang Pich", email: "sreyneang@gmail.com", title: "UI/UX Designer", location: "Phnom Penh", skills: ["Figma", "Prototyping", "Research"], experienceYears: 3, status: "interviewing", profileCompletion: 85, applications: 9, createdAt: new Date("2026-08-20") },
    { id: "s3", name: "Vibol Ny", email: "vibol.ny@gmail.com", title: "Backend Developer", location: "Siem Reap", skills: ["Java", "Spring Boot", "PostgreSQL", "Docker", "Redis"], experienceYears: 4, status: "employed", profileCompletion: 100, applications: 5, createdAt: new Date("2026-07-02") },
    { id: "s4", name: "Chantha Heng", email: "chantha.h@gmail.com", title: "Mobile Developer", location: "Phnom Penh", skills: ["Flutter", "Dart", "Firebase"], experienceYears: 1, status: "open", profileCompletion: 70, applications: 11, createdAt: new Date("2026-09-04") },
    { id: "s5", name: "Rotha Sam", email: "rotha.sam@gmail.com", title: "Data Analyst", location: "Battambang", skills: ["SQL", "Excel", "Power BI", "Python"], experienceYears: 2, status: "open", profileCompletion: 64, applications: 7, createdAt: new Date("2026-09-15") },
    { id: "s6", name: "Malis Chea", email: "malis.chea@gmail.com", title: "Accountant", location: "Phnom Penh", skills: ["QuickBooks", "Tax", "Excel"], experienceYears: 5, status: "employed", profileCompletion: 88, applications: 3, createdAt: new Date("2026-06-21") },
    { id: "s7", name: "Piseth Mao", email: "piseth.mao@gmail.com", title: "Laravel Developer", location: "Phnom Penh", skills: ["Laravel", "PHP", "MySQL", "Vue"], experienceYears: 3, status: "interviewing", profileCompletion: 90, applications: 12, createdAt: new Date("2026-08-01") },
    { id: "s8", name: "Kunthea Lim", email: "kunthea.lim@gmail.com", title: "Digital Marketing", location: "Phnom Penh", skills: ["SEO", "Facebook Ads", "Canva"], experienceYears: 0, status: "open", profileCompletion: 45, applications: 4, createdAt: new Date("2026-10-08") },
    { id: "s9", name: "Sokha Ouk", email: "sokha.ouk@gmail.com", title: "DevOps Engineer", location: "Remote", skills: ["AWS", "Docker", "Kubernetes", "CI/CD"], experienceYears: 6, status: "open", profileCompletion: 95, applications: 8, createdAt: new Date("2026-05-30") },
    { id: "s10", name: "Linda Tep", email: "linda.tep@gmail.com", title: "HR Officer", location: "Kampong Cham", skills: ["Recruitment", "Payroll"], experienceYears: 2, status: "employed", profileCompletion: 58, applications: 2, createdAt: new Date("2026-09-27") },
    { id: "s11", name: "Bunthoeun Sao", email: "bunthoeun@gmail.com", title: "QA Engineer", location: "Phnom Penh", skills: ["Selenium", "Postman", "Jira", "Cypress"], experienceYears: 3, status: "open", profileCompletion: 77, applications: 10, createdAt: new Date("2026-10-19") },
    { id: "s12", name: "Reaksmey Yin", email: "reaksmey.yin@gmail.com", title: "Graphic Designer", location: "Phnom Penh", skills: ["Photoshop", "Illustrator"], experienceYears: 1, status: "interviewing", profileCompletion: 66, applications: 6, createdAt: new Date("2026-11-02") },
];

export default function JobSeekersPage() {
    return (
        <main className="min-h-screen bg-[#f5f5f9]">
            <JobSeekersTable seekers={seekers} />
        </main>
    );
}