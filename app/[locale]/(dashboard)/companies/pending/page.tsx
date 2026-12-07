import { PendingApprovalTable, type PendingCompany } from "@/src/features/dashboard/components/PendingApprovalTable";

const pending: PendingCompany[] = [
    { id: "p1", name: "Wing Bank", email: "talent@wingbank.com.kh", website: "wingbank.com.kh", industry: "Banking & Finance", location: "Phnom Penh", size: "500+", hasLicense: true, submittedAt: new Date("2026-11-10") },
    { id: "p2", name: "Pathmazing", email: "hr@pathmazing.com", website: "pathmazing.com", industry: "Software", location: "Phnom Penh", size: "11-50", hasLicense: true, submittedAt: new Date("2026-11-11") },
    { id: "p3", name: "Mekong Logistics", email: "hr@mekonglog.com", website: "mekonglog.com", industry: "Logistics", location: "Phnom Penh", size: "51-200", hasLicense: false, submittedAt: new Date("2026-10-28") },
    { id: "p4", name: "Sunrise Education", email: "admin@sunriseedu.com", website: "sunriseedu.com", industry: "Education", location: "Kampong Cham", size: "11-50", hasLicense: true, submittedAt: new Date("2026-11-12") },
    { id: "p5", name: "Tonle Sap Foods", email: "hr@tonlefoods.com", website: "tonlefoods.com", industry: "Food & Beverage", location: "Siem Reap", size: "51-200", hasLicense: false, submittedAt: new Date("2026-11-13") },
    { id: "p6", name: "Techo Digital", email: "contact@techodigital.com", website: "techodigital.com", industry: "Marketing", location: "Phnom Penh", size: "1-10", hasLicense: true, submittedAt: new Date("2026-11-14") },
    { id: "p7", name: "Angkor Clinic", email: "hr@angkorclinic.com", website: "angkorclinic.com", industry: "Healthcare", location: "Siem Reap", size: "51-200", hasLicense: true, submittedAt: new Date("2026-11-14") },
    { id: "p8", name: "Bokor Construction", email: "info@bokorbuild.com", website: "bokorbuild.com", industry: "Construction", location: "Kampot", size: "201-500", hasLicense: false, submittedAt: new Date("2026-11-15") },
];

export default function PendingApprovalPage() {
    return (
        <main className="min-h-screen bg-[#f5f5f9]">
            <PendingApprovalTable initial={pending} />
        </main>
    );
}