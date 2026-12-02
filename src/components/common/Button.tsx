"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type ButtonTone = "primary" | "secondary" | "success" | "danger" | "info" | "warning";
export type ButtonVariant = "solid" | "soft" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonAction = "submit" | "update" | "edit" | "delete";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    /** Preset for the 4 common buttons. Any other prop overrides the preset. */
    action?: ButtonAction;
    tone?: ButtonTone;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    /** Square button with only the icon. Needs aria-label. */
    iconOnly?: boolean;
    /** Pass false to hide the preset icon. */
    icon?: ReactNode | false;
    fullWidth?: boolean;
    children?: ReactNode;
};

/* ------------------------------------------------------------------ */
/* Icons (no dependency)                                               */
/* ------------------------------------------------------------------ */

const svg = (d: string) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
        <path d={d} />
    </svg>
);

const ICONS: Record<ButtonAction, ReactNode> = {
    submit: svg("M20 6 9 17l-5-5"),
    update: svg("M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"),
    edit: svg("M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"),
    delete: svg("M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"),
};

const Spinner = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 animate-spin">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
);

/* ------------------------------------------------------------------ */
/* Presets for your 4 buttons                                          */
/* ------------------------------------------------------------------ */

const PRESETS: Record<
    ButtonAction,
    { tone: ButtonTone; variant: ButtonVariant; label: string; type: "button" | "submit" }
> = {
    submit: { tone: "primary", variant: "solid", label: "Submit", type: "submit" },
    update: { tone: "success", variant: "solid", label: "Update", type: "submit" },
    edit: { tone: "primary", variant: "soft", label: "Edit", type: "button" },
    delete: { tone: "danger", variant: "soft", label: "Delete", type: "button" },
};

/* ------------------------------------------------------------------ */
/* Style maps (full class strings so Tailwind can see them)            */
/* ------------------------------------------------------------------ */

const STYLES: Record<ButtonVariant, Record<ButtonTone, string>> = {
    solid: {
        primary: "bg-[#696cff] text-white shadow-[0_2px_4px_0_rgba(105,108,255,0.4)] hover:bg-[#5f61e6]",
        secondary: "bg-[#8592a3] text-white shadow-[0_2px_4px_0_rgba(133,146,163,0.4)] hover:bg-[#7a8695]",
        success: "bg-[#71dd37] text-white shadow-[0_2px_4px_0_rgba(113,221,55,0.4)] hover:bg-[#67c932]",
        danger: "bg-[#ff3e1d] text-white shadow-[0_2px_4px_0_rgba(255,62,29,0.4)] hover:bg-[#e63719]",
        info: "bg-[#03c3ec] text-white shadow-[0_2px_4px_0_rgba(3,195,236,0.4)] hover:bg-[#03b0d5]",
        warning: "bg-[#ffab00] text-white shadow-[0_2px_4px_0_rgba(255,171,0,0.4)] hover:bg-[#e69a00]",
    },
    soft: {
        primary: "bg-[#e7e7ff] text-[#696cff] hover:bg-[#696cff] hover:text-white",
        secondary: "bg-[#ebeef0] text-[#8592a3] hover:bg-[#8592a3] hover:text-white",
        success: "bg-[#e8fadf] text-[#71dd37] hover:bg-[#71dd37] hover:text-white",
        danger: "bg-[#ffe0db] text-[#ff3e1d] hover:bg-[#ff3e1d] hover:text-white",
        info: "bg-[#d7f5fc] text-[#03c3ec] hover:bg-[#03c3ec] hover:text-white",
        warning: "bg-[#fff2d6] text-[#ffab00] hover:bg-[#ffab00] hover:text-white",
    },
    outline: {
        primary: "border border-[#696cff] text-[#696cff] hover:bg-[#696cff]/10",
        secondary: "border border-[#8592a3] text-[#8592a3] hover:bg-[#8592a3]/10",
        success: "border border-[#71dd37] text-[#71dd37] hover:bg-[#71dd37]/10",
        danger: "border border-[#ff3e1d] text-[#ff3e1d] hover:bg-[#ff3e1d]/10",
        info: "border border-[#03c3ec] text-[#03c3ec] hover:bg-[#03c3ec]/10",
        warning: "border border-[#ffab00] text-[#ffab00] hover:bg-[#ffab00]/10",
    },
    ghost: {
        primary: "text-[#696cff] hover:bg-[#696cff]/10",
        secondary: "text-[#8592a3] hover:bg-[#8592a3]/10",
        success: "text-[#71dd37] hover:bg-[#71dd37]/10",
        danger: "text-[#ff3e1d] hover:bg-[#ff3e1d]/10",
        info: "text-[#03c3ec] hover:bg-[#03c3ec]/10",
        warning: "text-[#ffab00] hover:bg-[#ffab00]/10",
    },
};

const SIZES: Record<ButtonSize, { text: string; pad: string; square: string }> = {
    sm: { text: "text-[0.8125rem]", pad: "h-8 px-3", square: "h-8 w-8" },
    md: { text: "text-[0.9375rem]", pad: "h-10 px-5", square: "h-10 w-10" },
    lg: { text: "text-[1rem]", pad: "h-12 px-6", square: "h-12 w-12" },
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        action,
        tone,
        variant,
        size = "md",
        loading = false,
        iconOnly = false,
        icon,
        fullWidth = false,
        type,
        disabled,
        className = "cursor-pointer",
        children,
        ...rest
    },
    ref,
) {
    const preset = action ? PRESETS[action] : undefined;

    const finalTone = tone ?? preset?.tone ?? "primary";
    const finalVariant = variant ?? preset?.variant ?? "solid";
    const finalType = type ?? preset?.type ?? "button";
    const label = children ?? preset?.label;
    const leftIcon = icon === false ? null : icon ?? (action ? ICONS[action] : null);
    const s = SIZES[size];

    return (
        <button
            ref={ref}
            type={finalType}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            aria-label={iconOnly && !rest["aria-label"] ? preset?.label : rest["aria-label"]}
            className={[
                "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap",
                "transition-colors duration-150",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff]",
                "disabled:cursor-not-allowed disabled:opacity-60",
                s.text,
                iconOnly ? s.square : s.pad,
                fullWidth ? "w-full" : "",
                STYLES[finalVariant][finalTone],
                className,
            ].join(" ")}
            {...rest}
        >
            {loading ? <Spinner /> : leftIcon}
            {!iconOnly && label}
        </button>
    );
});