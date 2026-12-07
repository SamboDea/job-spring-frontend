"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type Column<T> = {
    key: string;
    header: string;
    /** Plain value used for sorting and searching. */
    value?: (row: T) => string | number | Date | null | undefined;
    /** Custom cell. Falls back to value(row). */
    cell?: (row: T) => ReactNode;
    sortable?: boolean;
    align?: "left" | "center" | "right";
    className?: string;
};

export type DataTableProps<T> = {
    columns: Column<T>[];
    data: T[];
    rowKey: (row: T) => string;
    title?: string;
    loading?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    selectable?: boolean;
    onSelectionChange?: (rows: T[]) => void;
    /** Buttons rendered on the right of the toolbar (e.g. "Add job"). */
    toolbar?: ReactNode;
    /** Renders the last column; pass your edit / delete buttons. */
    rowActions?: (row: T) => ReactNode;
    onRowClick?: (row: T) => void;
    pageSizeOptions?: number[];
    defaultPageSize?: number;
    emptyTitle?: string;
    emptyDescription?: string;
};

type SortState = { key: string; dir: "asc" | "desc" } | null;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const toComparable = (v: unknown) =>
    v instanceof Date ? v.getTime() : typeof v === "string" ? v.toLowerCase() : v;

function compare(a: unknown, b: unknown) {
    const x = toComparable(a);
    const y = toComparable(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1; // nulls last
    if (y == null) return -1;
    if (x < y) return -1;
    if (x > y) return 1;
    return 0;
}

function pageList(current: number, total: number): (number | "…")[] {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    const set = new Set([1, total, current - 1, current, current + 1]);
    const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
    const out: (number | "…")[] = [];
    nums.forEach((n, i) => {
        if (i > 0 && n - nums[i - 1] > 1) out.push("…");
        out.push(n);
    });
    return out;
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" };

/* ------------------------------------------------------------------ */
/* Small icons (no dependency)                                         */
/* ------------------------------------------------------------------ */

const Chevron = ({ dir }: { dir: "left" | "right" }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === "left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
);

const SortIcon = ({ state }: { state: "asc" | "desc" | "none" }) => (
    <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden className="shrink-0">
        <path d="M6 1 2 5.5h8z" fill="currentColor"
            opacity={state === "asc" ? 1 : 0.3} />
        <path d="M6 13 2 8.5h8z" fill="currentColor"
            opacity={state === "desc" ? 1 : 0.3} />
    </svg>
);

const Checkbox = ({
    checked,
    indeterminate,
    onChange,
    label,
}: {
    checked: boolean;
    indeterminate?: boolean;
    onChange: () => void;
    label: string;
}) => (
    <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        ref={(el) => {
            if (el) el.indeterminate = !!indeterminate && !checked;
        }}
        onChange={onChange}
        onClick={(e) => e.stopPropagation()}
        className="h-[18px] w-[18px] cursor-pointer rounded border-[#d9dee3] accent-[#696cff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff]"
    />
);

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function DataTable<T>({
    columns,
    data,
    rowKey,
    title,
    loading = false,
    searchable = true,
    searchPlaceholder = "Search",
    selectable = false,
    onSelectionChange,
    toolbar,
    rowActions,
    onRowClick,
    pageSizeOptions = [10, 25, 50],
    defaultPageSize = 10,
    emptyTitle = "No results found",
    emptyDescription = "Try a different search or clear your filters.",
}: DataTableProps<T>) {
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<SortState>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [selected, setSelected] = useState<Set<string>>(new Set());

    /* keep selection in sync when rows disappear (e.g. approved / deleted) */
    useEffect(() => {
        setSelected((prev) => {
            if (prev.size === 0) return prev;
            const live = new Set(data.map(rowKey));
            const next = new Set([...prev].filter((k) => live.has(k)));
            return next.size === prev.size ? prev : next;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data]);

    /* filter -> sort -> paginate */
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return data;
        return data.filter((row) =>
            columns.some((c) => {
                const v = c.value?.(row);
                return v != null && String(v instanceof Date ? v.toISOString() : v).toLowerCase().includes(q);
            }),
        );
    }, [data, columns, query]);

    const sorted = useMemo(() => {
        if (!sort) return filtered;
        const col = columns.find((c) => c.key === sort.key);
        if (!col?.value) return filtered;
        const dir = sort.dir === "asc" ? 1 : -1;
        return [...filtered].sort((a, b) => dir * compare(col.value!(a), col.value!(b)));
    }, [filtered, columns, sort]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    const rows = sorted.slice(start, start + pageSize);

    /* selection */
    const emit = (next: Set<string>) => {
        setSelected(next);
        onSelectionChange?.(data.filter((r) => next.has(rowKey(r))));
    };
    const toggleRow = (row: T) => {
        const next = new Set(selected);
        const k = rowKey(row);
        next.has(k) ? next.delete(k) : next.add(k);
        emit(next);
    };
    const pageKeys = rows.map(rowKey);
    const allOnPage = pageKeys.length > 0 && pageKeys.every((k) => selected.has(k));
    const someOnPage = pageKeys.some((k) => selected.has(k));
    const togglePage = () => {
        const next = new Set(selected);
        pageKeys.forEach((k) => (allOnPage ? next.delete(k) : next.add(k)));
        emit(next);
    };

    /* sorting: none -> asc -> desc -> none */
    const toggleSort = (key: string) => {
        setSort((s) =>
            !s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null,
        );
    };

    const colCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
    const showingFrom = sorted.length === 0 ? 0 : start + 1;
    const showingTo = Math.min(start + pageSize, sorted.length);

    return (
        <div className="overflow-hidden rounded-[0.375rem] bg-white shadow-[0_2px_6px_0_rgba(67,89,113,0.12)]">
            {/* Header + toolbar */}
            {(title || searchable || toolbar) && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
                    {title && <h2 className="text-[1.125rem] font-medium text-[#566a7f]">{title}</h2>}
                    <div className="ml-auto flex flex-wrap items-center gap-3">
                        {searchable && (
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setPage(1);
                                }}
                                placeholder={searchPlaceholder}
                                aria-label={searchPlaceholder}
                                className="h-10 w-56 rounded-md border border-[#d9dee3] px-3.5 text-[0.9375rem] text-[#697a8d] placeholder:text-[#b4bdc6] focus:border-[#696cff] focus:outline-none focus:ring-2 focus:ring-[#696cff]/20"
                            />
                        )}
                        {toolbar}
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[0.9375rem] text-[#697a8d]">
                    <thead>
                        <tr className="border-y border-[#d9dee3] bg-[#f5f5f9]/60">
                            {/* {selectable && (
                                <th className="w-12 px-6 py-3.5">
                                    <Checkbox
                                        label="Select all rows on this page"
                                        checked={allOnPage}
                                        indeterminate={someOnPage}
                                        onChange={togglePage}
                                    />
                                </th>
                            )} */}
                            {columns.map((c) => {
                                const active = sort?.key === c.key ? sort.dir : "none";
                                return (
                                    <th
                                        key={c.key}
                                        scope="col"
                                        aria-sort={
                                            active === "asc" ? "ascending" : active === "desc" ? "descending" : undefined
                                        }
                                        className={`whitespace-nowrap px-6 py-3.5 text-[0.8125rem] font-medium uppercase tracking-[1px] text-[#566a7f] ${alignClass[c.align ?? "left"]}`}
                                    >
                                        {c.sortable && c.value ? (
                                            <button
                                                type="button"
                                                onClick={() => toggleSort(c.key)}
                                                className="inline-flex items-center gap-1.5 uppercase tracking-[1px] hover:text-[#696cff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#696cff]"
                                            >
                                                {c.header}
                                                <SortIcon state={active} />
                                            </button>
                                        ) : (
                                            c.header
                                        )}
                                    </th>
                                );
                            })}
                            {rowActions && (
                                <th scope="col" className="px-6 py-3.5 text-right text-[0.8125rem] font-medium uppercase tracking-[1px] text-[#566a7f]">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            Array.from({ length: Math.min(pageSize, 5) }).map((_, i) => (
                                <tr key={i} className="border-b border-[#d9dee3] last:border-0">
                                    <td colSpan={colCount} className="px-6 py-4">
                                        <div className="h-4 w-full animate-pulse rounded bg-[#ebeef0]" />
                                    </td>
                                </tr>
                            ))
                        ) : rows.length === 0 ? (
                            <tr>
                                <td colSpan={colCount} className="px-6 py-14 text-center">
                                    <p className="text-[1rem] font-medium text-[#566a7f]">{emptyTitle}</p>
                                    <p className="mt-1 text-[0.875rem] text-[#a1acb8]">{emptyDescription}</p>
                                </td>
                            </tr>
                        ) : (
                            rows.map((row) => {
                                const k = rowKey(row);
                                const isSel = selected.has(k);
                                return (
                                    <tr
                                        key={k}
                                        onClick={onRowClick ? () => onRowClick(row) : undefined}
                                        className={`border-b border-[#d9dee3] last:border-0 transition-colors ${isSel ? "bg-[#696cff]/[0.06]" : "hover:bg-[#f5f5f9]"
                                            } ${onRowClick ? "cursor-pointer" : ""}`}
                                    >
                                        {/* {selectable && (
                                            <td className="px-6 py-3.5">
                                                <Checkbox
                                                    label="Select row"
                                                    checked={isSel}
                                                    onChange={() => toggleRow(row)}
                                                />
                                            </td>
                                        )} */}
                                        {columns.map((c) => {
                                            const content = c.cell ? c.cell(row) : (c.value?.(row) as ReactNode);
                                            return (
                                                <td
                                                    key={c.key}
                                                    className={`px-6 py-3.5 ${alignClass[c.align ?? "left"]} ${c.className ?? ""}`}
                                                >
                                                    {content instanceof Date ? content.toLocaleDateString() : content}
                                                </td>
                                            );
                                        })}
                                        {rowActions && (
                                            <td
                                                className="px-6 py-3.5 text-right"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {rowActions(row)}
                                            </td>
                                        )}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Footer: rows per page + range + pagination */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d9dee3] px-6 py-4 text-[0.875rem] text-[#697a8d]">
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-3">
                        Rows per page
                        <div className="relative">
                            <select
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 w-14 appearance-none rounded-md border border-[#d9dee3] bg-white pl-2 pr-7 focus:border-[#696cff] focus:outline-none"
                            >
                                {pageSizeOptions.map((n) => (
                                    <option key={n} value={n}>{n}</option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[#566a7f]" />
                        </div>
                    </label>
                    <span>
                        {showingFrom}–{showingTo} of {sorted.length}
                        {selectable && selected.size > 0 && ` · ${selected.size} selected`}
                    </span>
                </div>

                <nav aria-label="Pagination" className="flex items-center gap-1">
                    <PageButton label="Previous page" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
                        <Chevron dir="left" />
                    </PageButton>
                    {pageList(safePage, totalPages).map((p, i) =>
                        p === "…" ? (
                            <span key={`e${i}`} className="px-1.5 text-[#a1acb8]">…</span>
                        ) : (
                            <PageButton
                                key={p}
                                label={`Page ${p}`}
                                active={p === safePage}
                                onClick={() => setPage(p)}
                            >
                                {p}
                            </PageButton>
                        ),
                    )}
                    <PageButton label="Next page" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>
                        <Chevron dir="right" />
                    </PageButton>
                </nav>
            </div>
        </div>
    );
}

function PageButton({
    children,
    label,
    active,
    disabled,
    onClick,
}: {
    children: ReactNode;
    label: string;
    active?: boolean;
    disabled?: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            aria-label={label}
            aria-current={active ? "page" : undefined}
            disabled={disabled}
            onClick={onClick}
            className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-[0.8125rem] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696cff] disabled:cursor-not-allowed disabled:opacity-40 ${active
                ? "bg-[#696cff] text-white shadow-[0_2px_4px_0_rgba(105,108,255,0.4)]"
                : "text-[#697a8d] hover:bg-[#696cff]/10 hover:text-[#696cff]"
                }`}
        >
            {children}
        </button>
    );
}