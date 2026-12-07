import { CompaniesTable, type Company } from "@/src/features/dashboard/components/CompaniesTable";

const companies: Company[] = [
    { id: "c1", name: "Kilo IT", email: "hr@kiloit.com", website: "kiloit.com", industry: "Software", location: "Phnom Penh", size: "51-200", openJobs: 6, totalApplicants: 142, status: "verified", createdAt: new Date("2026-03-18") },
    { id: "c2", name: "Smart Axiata", email: "careers@smart.com.kh", website: "smart.com.kh", industry: "Telecommunications", location: "Phnom Penh", size: "500+", openJobs: 12, totalApplicants: 388, status: "verified", createdAt: new Date("2026-03-22") },
    { id: "c3", name: "Wing Bank", email: "talent@wingbank.com.kh", website: "wingbank.com.kh", industry: "Banking & Finance", location: "Phnom Penh", size: "500+", openJobs: 0, totalApplicants: 0, status: "pending", createdAt: new Date("2026-11-10") },
    { id: "c4", name: "ABA Bank", email: "jobs@ababank.com", website: "ababank.com", industry: "Banking & Finance", location: "Phnom Penh", size: "500+", openJobs: 18, totalApplicants: 524, status: "verified", createdAt: new Date("2026-04-05") },
    { id: "c5", name: "Cellcard", email: "careers@cellcard.com.kh", website: "cellcard.com.kh", industry: "Telecommunications", location: "Phnom Penh", size: "201-500", openJobs: 5, totalApplicants: 97, status: "verified", createdAt: new Date("2026-05-27") },
    { id: "c6", name: "Pathmazing", email: "hr@pathmazing.com", website: "pathmazing.com", industry: "Software", location: "Phnom Penh", size: "11-50", openJobs: 0, totalApplicants: 0, status: "pending", createdAt: new Date("2026-11-11") },
    { id: "c7", name: "Nham24", email: "recruit@nham24.com", website: "nham24.com", industry: "Food Delivery", location: "Phnom Penh", size: "201-500", openJobs: 7, totalApplicants: 163, status: "verified", createdAt: new Date("2026-07-02") },
    { id: "c8", name: "Khmer24", email: "jobs@khmer24.com", website: "khmer24.com", industry: "E-commerce", location: "Phnom Penh", size: "51-200", openJobs: 0, totalApplicants: 41, status: "suspended", createdAt: new Date("2026-07-19") },
    { id: "c9", name: "Angkor Hospitality", email: "hr@angkorhotels.com", website: "angkorhotels.com", industry: "Hospitality", location: "Siem Reap", size: "201-500", openJobs: 9, totalApplicants: 120, status: "verified", createdAt: new Date("2026-06-14") },
    { id: "c10", name: "Battambang Agro", email: "info@bbagro.com", website: "bbagro.com", industry: "Agriculture", location: "Battambang", size: "11-50", openJobs: 2, totalApplicants: 18, status: "verified", createdAt: new Date("2026-08-09") },
    { id: "c11", name: "Mekong Logistics", email: "hr@mekonglog.com", website: "mekonglog.com", industry: "Logistics", location: "Phnom Penh", size: "51-200", openJobs: 4, totalApplicants: 56, status: "pending", createdAt: new Date("2026-10-28") },
    { id: "c12", name: "Bayon Studio", email: "hello@bayonstudio.com", website: "bayonstudio.com", industry: "Design & Media", location: "Phnom Penh", size: "1-10", openJobs: 1, totalApplicants: 12, status: "verified", createdAt: new Date("2026-09-21") },
];

export default function CompaniesDemoPage() {
    return (
        <main className="min-h-screen bg-[#f5f5f9]">
            <CompaniesTable companies={companies} />
        </main>
    );
}