"use client";

import { AlertTriangle, CheckCircle2, Loader2, Plus, Sparkles, X } from "lucide-react";

export interface ExtraFieldOption {
    value: string;
    label: string;
}

export interface ExtraField<T> {
    key: string;
    label: string;
    /** default: "select" */
    type?: "select" | "date" | "text" | "email";
    /** only for type "select" */
    options?: ExtraFieldOption[] | ((item: T) => ExtraFieldOption[]);
    placeholder?: string;
    getValue: (item: T) => string;
    /** default: always visible */
    isVisible?: (item: T) => boolean;
    required?: boolean;
}

interface Props<T> {
    title?: string;
    items: T[];
    getTitle: (item: T) => string;
    getSubtitle?: (item: T) => string;
    isDuplicate?: (item: T) => boolean;
    isInvalid?: (item: T) => boolean;
    invalidText?: string;
    extraFields?: ExtraField<T>[];
    onFieldChange?: (index: number, key: string, value: string) => void;
    disabled?: boolean;
    busy?: boolean;
    error?: string | null;
    onAdd: (index: number) => void;
    onAddAll: () => void;
    onDismiss: (index: number) => void;
    onDismissAll?: () => void;
}

const inputBase =
    "min-w-[140px] rounded-md border bg-white px-2 py-1 text-xs text-gray-800 outline-none transition-colors focus:border-[#07c4ec] disabled:cursor-not-allowed disabled:opacity-50";

export default function ImportedItemsPanel<T>({
    title = "Imported from your CV",
    items,
    getTitle,
    getSubtitle,
    isDuplicate,
    isInvalid,
    invalidText = "Needs review (missing or unmatched fields). Complete them below.",
    extraFields = [],
    onFieldChange,
    disabled,
    busy,
    error,
    onAdd,
    onAddAll,
    onDismiss,
    onDismissAll,
}: Props<T>) {
    if (items.length === 0) return null;

    return (
        <div className="mb-4 overflow-hidden rounded-xl border border-[#07c4ec]/30 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#07c4ec]/10 to-[#71dd37]/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#07c4ec]" />
                    <p className="truncate text-sm font-semibold text-gray-800">{title}</p>
                    <span className="shrink-0 rounded-full bg-[#07c4ec] px-2 py-0.5 text-xs font-medium text-white">
                        {items.length}
                    </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {onDismissAll && (
                        <button
                            type="button"
                            onClick={onDismissAll}
                            disabled={!!busy}
                            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <X className="h-3.5 w-3.5" />
                            Dismiss all
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onAddAll}
                        disabled={!!(disabled || busy)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#07c4ec] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#06b0d3] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {busy ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                Adding...
                            </>
                        ) : (
                            <>
                                <Plus className="h-3.5 w-3.5" />
                                Add all
                            </>
                        )}
                    </button>
                </div>
            </div>

            {error && (
                <p className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">{error}</p>
            )}

            <ul className="divide-y divide-gray-100">
                {items.map((item, i) => {
                    const dup = !!isDuplicate?.(item);
                    const invalid = !!isInvalid?.(item);
                    const itemTitle = getTitle(item) || "Untitled";
                    const visibleFields = dup
                        ? []
                        : extraFields.filter((f) => (f.isVisible ? f.isVisible(item) : true));

                    return (
                        <li
                            key={i}
                            className={`flex items-start justify-between gap-3 px-4 py-3 transition-colors hover:bg-gray-50 ${dup ? "opacity-70" : ""
                                }`}
                        >
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-gray-800">{itemTitle}</p>
                                {getSubtitle && (
                                    <p className="truncate text-xs text-gray-500">{getSubtitle(item)}</p>
                                )}

                                {dup && (
                                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Already in your profile
                                    </span>
                                )}
                                {!dup && invalid && (
                                    <span className="mt-1 inline-flex items-start gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700">
                                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                                        {invalidText}
                                    </span>
                                )}

                                {visibleFields.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {visibleFields.map((field) => {
                                            const value = field.getValue(item) ?? "";
                                            const missing = !!field.required && !value;
                                            const borderCls = missing ? "border-amber-400" : "border-gray-300";
                                            const isDate = field.type === "date";
                                            const options =
                                                typeof field.options === "function"
                                                    ? field.options(item)
                                                    : field.options ?? [];

                                            return (
                                                <label
                                                    key={field.key}
                                                    className="flex flex-col gap-0.5 text-[11px] font-medium text-gray-500"
                                                >
                                                    <span>
                                                        {field.label}
                                                        {field.required && <span className="text-red-500"> *</span>}
                                                    </span>

                                                    {field.type === "date" ? (
                                                        <input
                                                            type="date"
                                                            value={value}
                                                            disabled={!!busy}
                                                            onChange={(e) => onFieldChange?.(i, field.key, e.target.value)}
                                                            className={`${inputBase} ${borderCls}`}
                                                        />
                                                    ) : field.type === "text" || field.type === "email" ? (
                                                        <input
                                                            type={field.type}
                                                            value={value}
                                                            placeholder={field.placeholder}
                                                            disabled={!!busy}
                                                            onChange={(e) => onFieldChange?.(i, field.key, e.target.value)}
                                                            className={`${inputBase} ${borderCls}`}
                                                        />
                                                    ) : (
                                                        <select
                                                            value={value}
                                                            disabled={!!busy || options.length === 0}
                                                            onChange={(e) => onFieldChange?.(i, field.key, e.target.value)}
                                                            className={`${inputBase} cursor-pointer ${borderCls}`}
                                                        >
                                                            <option value="">{field.placeholder ?? "Select..."}</option>
                                                            {options.map((opt) => (
                                                                <option key={opt.value} value={opt.value}>
                                                                    {opt.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => onAdd(i)}
                                    disabled={!!(disabled || busy || dup || invalid)}
                                    className="flex cursor-pointer items-center gap-1 rounded-full border border-[#07c4ec] px-3 py-1 text-xs font-medium text-[#07c4ec] transition-colors hover:bg-[#07c4ec] hover:text-white disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                                >
                                    <Plus className="h-3 w-3" />
                                    Add
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDismiss(i)}
                                    aria-label={`Dismiss ${itemTitle}`}
                                    className="cursor-pointer rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}