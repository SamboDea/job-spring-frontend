import { Home, Building, Users, FileText, Calendar, TrendingUp, Settings } from "lucide-react";

export const sidebar = [
    {
        title: "Dashboard",
        icon: Home,
        href: "/dashboard",
        roles: ["admin", "employer"],
    },
    {
        title: "Manage Companies",
        icon: Building,
        href: "/companies",
        roles: ["admin"],
    },
    {
        title: "Job Posts",
        icon: FileText,
        href: "/jobs",
        roles: ["admin", "employer"],
        children: [
            { title: "All Jobs", href: "/jobs" },
            { title: "Post New Job", href: "/jobs/new" },
        ],
    },
    {
        title: "Applications",
        icon: Users,
        href: "/applications",
        roles: ["admin", "employer"],
    },
    {
        title: "Interviews",
        icon: Calendar,
        href: "/interviews",
        roles: ["admin", "employer"],
    },
    {
        title: "Statistics",
        icon: TrendingUp,
        href: "/statistics",
        roles: ["admin", "employer"],
    },
    {
        title: "Settings",
        icon: Settings,
        href: "/settings",
        roles: ["admin", "employer"],
    },
];