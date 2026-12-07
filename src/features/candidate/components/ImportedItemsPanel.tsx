"use client";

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
        <div className="mb-4 rounded-lg border border-dashed border-[#07c4ec]/60 bg-[#07c4ec]/5 p-4">
            <div className="mb-2 flex items-center justify-between">
                <p className="font-medium text-gray-800">
                    {title} ({items.length})
                </p>
                <button
                    type="button"
                    className="cursor-pointer text-sm font-medium text-[#07c4ec] disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={disabled || busy}
                    onClick={onAddAll}
                >
                    {busy ? "Adding..." : "Add all"}
                </button>
            </div>

            {error && <p className="mb-2 text-sm text-red-600">{error}</p>}

            {items.map((item, i) => {
                const dup = isDuplicate?.(item);
                const invalid = isInvalid?.(item);
                return (
                    <div key={i} className="flex items-center justify-between gap-3 border-t border-[#07c4ec]/20 py-2">
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-gray-800">{getTitle(item) || "Untitled"}</p>
                            {getSubtitle && <p className="truncate text-xs text-gray-500">{getSubtitle(item)}</p>}
                            {dup && <p className="text-xs text-amber-600">Already in your profile</p>}
                            {!dup && invalid && <p className="text-xs text-amber-600">{invalidText}</p>}
                        </div>
                        <div className="flex shrink-0 gap-3 text-sm">
                            <button
                                type="button"
                                className="cursor-pointer text-[#07c4ec] disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={disabled || busy || dup || invalid}
                                onClick={() => onAdd(i)}
                            >
                                Add
                            </button>
                            <button type="button" className="cursor-pointer text-gray-500" onClick={() => onDismiss(i)}>
                                Dismiss
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}