"use client";

import { useMemo, useState } from "react";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { StatusBadge, type BadgeTone } from "@/src/components/tables/StatusBadge";
import { Button } from "@/src/components/common/Button";

export type UserRole = "admin" | "company";
export type UserStatus = "active" | "pending" | "banned";

export type AppUser = {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    emailVerified: boolean;
    lastLogin: Date | null;
    createdAt: Date;
};

const ROLE_TONE: Record<UserRole, BadgeTone> = {
    admin: "danger",
    company: "info",
};

const STATUS_TONE: Record<UserStatus, BadgeTone> = {
    active: "success",
    pending: "warning",
    banned: "secondary",
};

const AVATAR_TONES = [
    "bg-[#e7e7ff] text-[#696cff]",
    "bg-[#e8fadf] text-[#71dd37]",
    "bg-[#d7f5fc] text-[#03c3ec]",
    "bg-[#fff2d6] text-[#ffab00]",
    "bg-[#ffe0db] text-[#ff3e1d]",
];

const initials = (name: string) =>
    name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

const avatarTone = (id: string) =>
    AVATAR_TONES[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];

const fmt = (d: Date | null) =>
    d ? d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Never";

const columns: Column<AppUser>[] = [
    {
        key: "name",
        header: "User",
        sortable: true,
        value: (u) => `${u.name} ${u.email}`,
        cell: (u) => (
            <div className="flex items-center gap-3">
                <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold ${avatarTone(u.id)}`}
                    aria-hidden
                >
                    {initials(u.name)}
                </span>
                <div className="min-w-0">
                    <p className="truncate font-medium text-[#566a7f]">{u.name}</p>
                    <p className="truncate text-[0.8125rem] text-[#a1acb8]">{u.email}</p>
                </div>
            </div>
        ),
    },
    {
        key: "role",
        header: "Role",
        sortable: true,
        value: (u) => u.role,
        cell: (u) => <StatusBadge tone={ROLE_TONE[u.role]}>{u.role}</StatusBadge>,
    },
    {
        key: "status",
        header: "Status",
        sortable: true,
        value: (u) => u.status,
        cell: (u) => <StatusBadge tone={STATUS_TONE[u.status]}>{u.status}</StatusBadge>,
    },
    {
        key: "emailVerified",
        header: "Email",
        value: (u) => (u.emailVerified ? "verified" : "unverified"),
        cell: (u) => (
            <span className={u.emailVerified ? "text-[#71dd37]" : "text-[#a1acb8]"}>
                {u.emailVerified ? "Verified" : "Unverified"}
            </span>
        ),
    },
    { key: "lastLogin", header: "Last login", sortable: true, value: (u) => u.lastLogin, cell: (u) => fmt(u.lastLogin) },
    { key: "createdAt", header: "Joined", sortable: true, value: (u) => u.createdAt, cell: (u) => fmt(u.createdAt) },
];

export function UsersTable({ users }: { users: AppUser[] }) {
    const [role, setRole] = useState<"all" | UserRole>("all");

    const data = useMemo(
        () => (role === "all" ? users : users.filter((u) => u.role === role)),
        [users, role],
    );

    const onEdit = (u: AppUser) => console.log("edit", u.id);
    const onDelete = (u: AppUser) => {
        if (window.confirm(`Delete ${u.name}?`)) console.log("delete", u.id);
    };

    return (
        <DataTable
            title="Users"
            columns={columns}
            data={data}
            rowKey={(u) => u.id}
            selectable
            searchPlaceholder="Search name or email"
            toolbar={
                <>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as "all" | UserRole)}
                        aria-label="Filter by role"
                        className="h-10 rounded-md border border-[#d9dee3] bg-white px-3 text-[0.9375rem] text-[#697a8d] focus:border-[#696cff] focus:outline-none"
                    >
                        <option value="all">All roles</option>
                        <option value="admin">Admin</option>
                        <option value="company">Company</option>
                    </select>
                    <Button onClick={() => console.log("add user")}>Add user</Button>
                </>
            }
            rowActions={(u) => (
                <div className="flex justify-end gap-1">
                    <Button action="edit" iconOnly size="sm" variant="ghost" aria-label={`Edit ${u.name}`} onClick={() => onEdit(u)} />
                    <Button action="delete" iconOnly size="sm" variant="ghost" aria-label={`Delete ${u.name}`} onClick={() => onDelete(u)} />
                </div>
            )}
            emptyTitle="No users found"
            emptyDescription="Try another role or search term."
        />
    );
}