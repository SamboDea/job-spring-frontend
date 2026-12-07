import Link from "next/link";
import {
    ArrowLeft,
    Briefcase,
    Calendar,
    Eye,
    GraduationCap,
    Globe,
    Mail,
    MapPin,
    Phone,
} from "lucide-react";

/* ---------- Static data (replace with an API call later) ---------- */

type Candidate = {
    id: string;
    name: string;
    title: string;
    location: string;
    email: string;
    phone: string;
    profilePicture: string | null;
    status: "Open to work" | "Employed" | "Not looking";
    expectedSalary: string;
    summary: string;
    skills: string[];
    languages: { name: string; level: string }[];
    experience: {
        role: string;
        company: string;
        period: string;
        description: string;
    }[];
    education: {
        degree: string;
        school: string;
        period: string;
    }[];
};

const candidate: Candidate = {
    id: "1",
    name: "Sokha Chan",
    title: "Frontend Developer",
    location: "Phnom Penh, Cambodia",
    email: "sokha.chan@example.com",
    phone: "+855 12 345 678",
    profilePicture: null,
    status: "Open to work",
    expectedSalary: "$600 – $900 / month",
    summary:
        "Frontend developer with two years of experience building dashboards and web portals with React and Next.js. Comfortable working with REST APIs, and I care about clean, accessible interfaces that work well on slow connections.",
    skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit", "REST APIs", "Git", "Figma"],
    languages: [
        { name: "Khmer", level: "Native" },
        { name: "English", level: "Professional" },
    ],
    experience: [
        {
            role: "Web Developer",
            company: "Example Training Institute",
            period: "Jan 2025 – Present",
            description:
                "Maintain the institute's web portal and build new features for students and staff.",
        },
        {
            role: "Frontend Intern",
            company: "Example IT Company",
            period: "Jul 2024 – Dec 2024",
            description:
                "Built reusable React components and fixed UI bugs across two client projects.",
        },
    ],
    education: [
        {
            degree: "Bachelor of Information Technologies",
            school: "Example Technical University",
            period: "2021 – 2025",
        },
    ],
};

/* ---------- Helpers ---------- */

function getInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const statusStyles: Record<Candidate["status"], string> = {
    "Open to work": "bg-emerald-50 text-emerald-700",
    Employed: "bg-sky-50 text-sky-700",
    "Not looking": "bg-gray-100 text-gray-600",
};

function Card({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-[14px] bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-base font-semibold text-[#32475c]">{title}</h2>
            {children}
        </section>
    );
}

/* ---------- Page ---------- */

export default async function CandidateProfilePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    // Next.js 15+: params is a Promise. On Next.js 14, use `params: { id: string }` and drop the await.
    const { id } = await params;

    // Static for now: every id shows the same candidate.
    const c = { ...candidate, id };

    return (
        <div className="mx-auto space-y-5">
            <Link
                href="/candidates"
                className="inline-flex items-center gap-1 text-sm text-[#566a7f] transition-colors hover:text-[#696cff]"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to candidates
            </Link>

            {/* Header */}
            <div className="flex flex-col gap-5 rounded-[14px] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e7e7ff] text-3xl font-semibold text-[#696cff]">
                    {c.profilePicture ? (
                        <img
                            src={c.profilePicture}
                            alt={`${c.name}'s profile picture`}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        getInitials(c.name)
                    )}
                </div>

                <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-2xl font-semibold text-[#32475c]">{c.name}</h1>
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[c.status]}`}
                        >
                            {c.status}
                        </span>
                    </div>
                    <p className="mt-1 text-[#566a7f]">{c.title}</p>
                    <p className="mt-2 flex items-center gap-1 text-sm text-[#566a7f]">
                        <MapPin className="h-4 w-4" />
                        {c.location}
                    </p>
                </div>

                <Link
                    href={`/dashboard/candidates/${c.id}/cv`}
                    className="flex items-center justify-center gap-1 rounded-md bg-[#696cff] px-4 py-2 text-sm text-white transition-colors hover:bg-[#5f61e6]"
                >
                    View CV <Eye className="h-4 w-4" />
                </Link>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
                {/* Sidebar */}
                <aside className="space-y-5">
                    <Card title="Contact">
                        <ul className="space-y-3 text-sm text-[#566a7f]">
                            <li className="flex items-center gap-2">
                                <Mail className="h-4 w-4 shrink-0" />
                                <a href={`mailto:${c.email}`} className="break-all hover:text-[#696cff]">
                                    {c.email}
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone className="h-4 w-4 shrink-0" />
                                <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-[#696cff]">
                                    {c.phone}
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Briefcase className="h-4 w-4 shrink-0" />
                                {c.expectedSalary}
                            </li>
                        </ul>
                    </Card>

                    <Card title="Skills">
                        <div className="flex flex-wrap gap-2">
                            {c.skills.map((skill) => (
                                <span
                                    key={skill}
                                    className="rounded-[14px] bg-[#f5f5f9] px-2.5 py-1 text-xs text-[#566a7f]"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </Card>

                    <Card title="Languages">
                        <ul className="space-y-5 text-sm">
                            {c.languages.map((l) => (
                                <li key={l.name} className="flex items-center justify-between text-[#566a7f]">
                                    <span className="flex items-center gap-2">
                                        <Globe className="h-4 w-4" />
                                        {l.name}
                                    </span>
                                    <span className="text-xs text-gray-500">{l.level}</span>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </aside>

                {/* Main column */}
                <div className="space-y-5 lg:col-span-2">
                    <Card title="About">
                        <p className="leading-relaxed text-[#566a7f]">{c.summary}</p>
                    </Card>

                    <Card title="Experience">
                        <ol className="space-y-5 border-l-2 border-[#e7e7ff] pl-6">
                            {c.experience.map((e) => (
                                <li key={`${e.company}-${e.period}`} className="relative">
                                    <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-[#696cff] ring-4 ring-white" />
                                    <h3 className="font-medium text-[#32475c]">{e.role}</h3>
                                    <p className="text-sm text-[#566a7f]">{e.company}</p>
                                    <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {e.period}
                                    </p>
                                    <p className="mt-2 text-sm leading-relaxed text-[#566a7f]">
                                        {e.description}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    </Card>

                    <Card title="Education">
                        <ul className="space-y-5">
                            {c.education.map((ed) => (
                                <li key={ed.degree} className="flex gap-3">
                                    <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#696cff]" />
                                    <div>
                                        <h3 className="font-medium text-[#32475c]">{ed.degree}</h3>
                                        <p className="text-sm text-[#566a7f]">{ed.school}</p>
                                        <p className="mt-1 text-xs text-gray-500">{ed.period}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
}