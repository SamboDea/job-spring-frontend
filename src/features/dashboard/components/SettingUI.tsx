"use client";

import { useId, useState, type ReactNode } from "react";

export const cardCls =
    "rounded-[0.375rem] bg-white shadow-[0_2px_6px_0_rgba(67,89,113,0.12)]";

export const inputCls =
    "h-11 w-full rounded-md border border-[#d9dee3] bg-white px-3.5 text-[0.9375rem] text-[#697a8d] placeholder:text-[#b4bdc6] focus:border-[#696cff] focus:outline-none focus:ring-2 focus:ring-[#696cff]/20 disabled:cursor-not-allowed disabled:bg-[#f5f5f9]";

/** Replace with your real request (server action / authClient call). */
export const simulateRequest = (ms = 700) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

/* ---------------------------------------------------------------- */

export function PageHeader({ title, description }: { title: string; description: string }) {
    return (
        <div className="mb-6">
            <h1 className="text-[1.5rem] font-semibold text-[#566a7f]">{title}</h1>
            <p className="mt-1 text-[0.9375rem] text-[#a1acb8]">{description}</p>
        </div>
    );
}

export function SettingsCard({
    title,
    description,
    children,
    footer,
}: {
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
}) {
    return (
        <section className={cardCls}>
            <div className="border-b border-[#d9dee3] px-6 py-5">
                <h2 className="text-[1.0625rem] font-medium text-[#566a7f]">{title}</h2>
                {description && <p className="mt-0.5 text-[0.8125rem] text-[#a1acb8]">{description}</p>}
            </div>
            <div className="px-6 py-5">{children}</div>
            {footer && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#d9dee3] px-6 py-4">
                    {footer}
                </div>
            )}
        </section>
    );
}

export function Field({
    label,
    value,
    onChange,
    type = "text",
    error,
    hint,
    autoComplete,
    placeholder,
    disabled,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    type?: "text" | "email" | "password";
    error?: string;
    hint?: string;
    autoComplete?: string;
    placeholder?: string;
    disabled?: boolean;
}) {
    const id = useId();
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-[0.8125rem] font-medium text-[#566a7f]">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type={isPassword && show ? "text" : type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    disabled={disabled}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error || hint ? `${id}-msg` : undefined}
                    className={`${inputCls} ${isPassword ? "pr-16" : ""} ${error ? "border-[#ff3e1d] focus:border-[#ff3e1d] focus:ring-[#ff3e1d]/20" : ""}`}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-label={show ? `Hide ${label}` : `Show ${label}`}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[0.75rem] font-medium text-[#696cff] hover:bg-[#696cff]/10"
                    >
                        {show ? "Hide" : "Show"}
                    </button>
                )}
            </div>
            {(error || hint) && (
                <p id={`${id}-msg`} className={`mt-1.5 text-[0.8125rem] ${error ? "text-[#ff3e1d]" : "text-[#a1acb8]"}`}>
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}

export function Toggle({
    checked,
    onChange,
    label,
    description,
    disabled,
}: {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
    description?: string;
    disabled?: boolean;
}) {
    const id = useId();
    return (
        <div className="flex items-start justify-between gap-6 py-4 first:pt-0 last:pb-0">
            <div>
                <p id={id} className="font-medium text-[#566a7f]">{label}</p>
                {description && (
                    <p id={`${id}-d`} className="mt-0.5 text-[0.8125rem] text-[#a1acb8]">{description}</p>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={id}
                aria-describedby={description ? `${id}-d` : undefined}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff] disabled:cursor-not-allowed disabled:opacity-60 ${checked ? "bg-[#696cff]" : "bg-[#d9dee3]"
                    }`}
            >
                <span
                    className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""
                        }`}
                />
            </button>
        </div>
    );
}

const NOTICE: Record<"success" | "danger" | "warning" | "info", string> = {
    success: "bg-[#e8fadf] text-[#3f8f14]",
    danger: "bg-[#ffe0db] text-[#e63719]",
    warning: "bg-[#fff2d6] text-[#a56f00]",
    info: "bg-[#e7e7ff] text-[#696cff]",
};

export function Notice({
    tone = "info",
    children,
    onDismiss,
}: {
    tone?: keyof typeof NOTICE;
    children: ReactNode;
    onDismiss?: () => void;
}) {
    return (
        <div
            role={tone === "danger" ? "alert" : "status"}
            className={`flex items-center justify-between gap-4 rounded-md px-4 py-3 text-[0.9375rem] ${NOTICE[tone]}`}
        >
            <span>{children}</span>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss message"
                    className="rounded px-2 text-[1.125rem] leading-none hover:bg-black/5"
                >
                    ×
                </button>
            )}
        </div>
    );
}