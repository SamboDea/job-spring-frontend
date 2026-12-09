"use client";

import { AlertTriangle, CheckCircle2, Loader2, Plus, Sparkles, X } from "lucide-react";

interface Props<T> {
    title?: string;
    items: T[];
    getTitle: (item: T) => string;
    getSubtitle?: (item: T) => string;
    isDuplicate?: (item: T) => boolean;
    isInvalid?: (item: T) => boolean;
    invalidText?: string;
    disabled?: boolean;
    busy?: boolean;
    error?: string | null;
    onAdd: (index: number) => void;
    onAddAll: () => void;
    onDismiss: (index: number) => void;
}

export default function ImportedItemsPanel<T>({
    title = "Imported from your CV",
    items,
    getTitle,
    getSubtitle,
    isDuplicate,
    isInvalid,
    invalidText = "Needs review (missing or unmatched fields). Add it manually below.",
    disabled,
    busy,
    error,
    onAdd,
    onAddAll,
    onDismiss,
}: Props<T>) {
    if (items.length === 0) return null;

    return (
        <div className="mb-4 overflow-hidden rounded-xl border border-[#07c4ec]/30 bg-white shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#07c4ec]/10 to-[#71dd37]/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#07c4ec]" />
                    <p className="truncate text-sm font-semibold text-gray-800">{title}</p>
                    <span className="shrink-0 rounded-full bg-[#07c4ec] px-2 py-0.5 text-xs font-medium text-white">
                        {items.length}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={onAddAll}
                    disabled={!!(disabled || busy)}
                    className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#07c4ec] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#06b0d3] disabled:cursor-not-allowed disabled:opacity-50"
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

            {error && (
                <p className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600">{error}</p>
            )}

            {/* Items */}
            <ul className="divide-y divide-gray-100">
                {items.map((item, i) => {
                    const dup = !!isDuplicate?.(item);
                    const invalid = !!isInvalid?.(item);
                    const title = getTitle(item) || "Untitled";

                    return (
                        <li
                            key={i}
                            className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-gray-50 ${dup ? "opacity-70" : ""
                                }`}
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-gray-800">{title}</p>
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
                                    aria-label={`Dismiss ${title}`}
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