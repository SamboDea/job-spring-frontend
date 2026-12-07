import type { ReactNode } from "react";

export type BadgeTone =
    | "primary"
    | "success"
    | "info"
    | "warning"
    | "danger"
    | "secondary";

const TONES: Record<BadgeTone, string> = {
    primary: "bg-[#e7e7ff] text-[#696cff]",
    success: "bg-[#e8fadf] text-[#71dd37]",
    info: "bg-[#d7f5fc] text-[#03c3ec]",
    warning: "bg-[#fff2d6] text-[#ffab00]",
    danger: "bg-[#ffe0db] text-[#ff3e1d]",
    secondary: "bg-[#ebeef0] text-[#8592a3]",
};

export function StatusBadge({
    tone = "primary",
    children,
}: {
    tone?: BadgeTone;
    children: ReactNode;
}) {
    return (
        <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-[0.75rem] font-semibold leading-none ${TONES[tone]}`}
        >
            {children}
        </span>
    );
}