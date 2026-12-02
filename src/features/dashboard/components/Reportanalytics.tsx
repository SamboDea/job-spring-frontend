"use client";

import { useMemo, useState } from "react";
import { DataTable, type Column } from "@/src/components/tables/DataTable";
import { Button } from "@/src/components/common/Button";

type RangeKey = "7d" | "30d" | "90d" | "12m";

const RANGES: Record<
    RangeKey,
    {
        label: string;
        scale: number;
        labels: string[];
        applications: number[];
        jobs: number[];
        signups: number;
        delta: { users: number; jobs: number; applications: number; hires: number };
    }
> = {
    "7d": {
        label: "7 days", scale: 0.1,
        labels: ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"],
        applications: [42, 58, 51, 73, 66, 35, 29],
        jobs: [4, 6, 5, 8, 7, 2, 1],
        signups: 61,
        delta: { users: 8.2, jobs: 4.5, applications: 6.1, hires: -2.3 },
    },
    "30d": {
        label: "30 days", scale: 0.4,
        labels: ["Oct 18", "Oct 23", "Oct 28", "Nov 2", "Nov 7", "Nov 12"],
        applications: [210, 248, 232, 291, 318, 356],
        jobs: [22, 25, 24, 31, 34, 38],
        signups: 268,
        delta: { users: 12.4, jobs: 9.8, applications: 14.2, hires: 5.6 },
    },
    "90d": {
        label: "90 days", scale: 1,
        labels: ["Aug 18", "Sep 1", "Sep 15", "Sep 29", "Oct 13", "Oct 27", "Nov 10"],
        applications: [480, 540, 610, 590, 700, 780, 820],
        jobs: [52, 58, 66, 63, 75, 84, 88],
        signups: 802,
        delta: { users: 15.1, jobs: 11.3, applications: 18.7, hires: 9.4 },
    },
    "12m": {
        label: "12 months", scale: 3.5,
        labels: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
        applications: [620, 700, 810, 880, 960, 1040, 1120, 1230, 1380, 1520, 1690, 1810],
        jobs: [70, 78, 90, 96, 104, 112, 121, 134, 150, 166, 182, 196],
        signups: 2940,
        delta: { users: 31.7, jobs: 27.9, applications: 35.4, hires: 22.1 },
    },
};

const FUNNEL = [
    { stage: "Applied", ratio: 1, color: "#696cff" },
    { stage: "Reviewed", ratio: 0.64, color: "#03c3ec" },
    { stage: "Interview", ratio: 0.28, color: "#ffab00" },
    { stage: "Offer", ratio: 0.11, color: "#71dd37" },
    { stage: "Hired", ratio: 0.074, color: "#71dd37" },
];

const INDUSTRIES = [
    { name: "Software", value: 380 },
    { name: "Banking & Finance", value: 290 },
    { name: "Telecommunications", value: 170 },
    { name: "Hospitality", value: 140 },
    { name: "Logistics", value: 110 },
    { name: "Education", value: 90 },
];

const COMPANIES = [
    { id: "c1", name: "ABA Bank", jobs: 18, applicants: 524, hires: 41 },
    { id: "c2", name: "Smart Axiata", jobs: 12, applicants: 388, hires: 27 },
    { id: "c3", name: "Kilo IT", jobs: 6, applicants: 142, hires: 14 },
    { id: "c4", name: "Nham24", jobs: 7, applicants: 163, hires: 11 },
    { id: "c5", name: "Angkor Hospitality", jobs: 9, applicants: 120, hires: 9 },
    { id: "c6", name: "Cellcard", jobs: 5, applicants: 97, hires: 6 },
    { id: "c7", name: "Mekong Logistics", jobs: 4, applicants: 56, hires: 4 },
];

const C = {
    primary: "#696cff",
    info: "#03c3ec",
    success: "#71dd37",
    warning: "#ffab00",
    danger: "#ff3e1d",
};

const num = (n: number) => Math.round(n).toLocaleString("en-US");
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const cardCls = "rounded-[0.375rem] bg-white shadow-[0_2px_6px_0_rgba(67,89,113,0.12)]";

function Card({ title, subtitle, children, className = "" }: {
    title: string; subtitle?: string; children: React.ReactNode; className?: string;
}) {
    return (
        <section className={`${cardCls} p-6 ${className}`}>
            <h2 className="text-[1.0625rem] font-medium text-[#566a7f]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[0.8125rem] text-[#a1acb8]">{subtitle}</p>}
            <div className="mt-5">{children}</div>
        </section>
    );
}

function Delta({ value }: { value: number }) {
    const up = value >= 0;
    return (
        <span
            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[0.75rem] font-semibold ${up ? "bg-[#e8fadf] text-[#4fa81f]" : "bg-[#ffe0db] text-[#ff3e1d]"
                }`}
        >
            {up ? "▲" : "▼"} {Math.abs(value).toFixed(1)}%
        </span>
    );
}

function Kpi({ label, value, delta }: { label: string; value: number; delta: number }) {
    return (
        <div className={`${cardCls} p-5`}>
            <p className="text-[0.875rem] text-[#a1acb8]">{label}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
                <p className="text-[1.75rem] font-semibold leading-none text-[#566a7f]">{num(value)}</p>
                <Delta value={delta} />
            </div>
            <p className="mt-2 text-[0.75rem] text-[#a1acb8]">vs previous period</p>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Charts (plain SVG, no dependency)                                   */
/* ------------------------------------------------------------------ */

type Series = { name: string; color: string; values: number[] };

function niceMax(m: number) {
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    const step = p / 2;
    return Math.ceil(m / step) * step;
}

function LineChart({ labels, series }: { labels: string[]; series: Series[] }) {
    const W = 640, H = 270, pl = 40, pr = 14, pt = 14, pb = 30;
    const [hover, setHover] = useState<number | null>(null);

    const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
    const n = labels.length;
    const x = (i: number) => pl + (i * (W - pl - pr)) / (n - 1);
    const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
    const line = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
    const first = series[0];
    const area = `${line(first.values)} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z`;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

    function onMove(e: React.MouseEvent<SVGSVGElement>) {
        const r = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * W;
        const i = Math.round(((px - pl) / (W - pl - pr)) * (n - 1));
        setHover(Math.max(0, Math.min(n - 1, i)));
    }

    return (
        <div className="relative">
            <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full"
                role="img"
                aria-label={`Line chart: ${series.map((s) => `${s.name} total ${sum(s.values)}`).join(", ")}`}
                onMouseMove={onMove}
                onMouseLeave={() => setHover(null)}
            >
                <defs>
                    <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={first.color} stopOpacity="0.25" />
                        <stop offset="100%" stopColor={first.color} stopOpacity="0" />
                    </linearGradient>
                </defs>

                {ticks.map((t) => (
                    <g key={t}>
                        <line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#d9dee3" strokeDasharray="3 4" />
                        <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#a1acb8">{num(t)}</text>
                    </g>
                ))}
                {labels.map((l, i) => (
                    <text key={l} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#a1acb8">{l}</text>
                ))}

                <path d={area} fill="url(#area-fill)" />
                {series.map((s) => (
                    <path key={s.name} d={line(s.values)} fill="none" stroke={s.color} strokeWidth="2.5"
                        strokeLinecap="round" strokeLinejoin="round" />
                ))}

                {hover !== null && (
                    <g>
                        <line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} stroke="#b4bdc6" />
                        {series.map((s) => (
                            <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="4.5"
                                fill="#fff" stroke={s.color} strokeWidth="2.5" />
                        ))}
                    </g>
                )}
            </svg>

            {hover !== null && (
                <div
                    className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-md bg-[#32475c] px-3 py-2 text-[0.75rem] text-white shadow-lg"
                    style={{ left: `${(x(hover) / W) * 100}%` }}
                >
                    <p className="mb-1 font-medium">{labels[hover]}</p>
                    {series.map((s) => (
                        <p key={s.name} className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                            {s.name}: {num(s.values[hover])}
                        </p>
                    ))}
                </div>
            )}

            <div className="mt-2 flex gap-5 pl-10 text-[0.8125rem] text-[#697a8d]">
                {series.map((s) => (
                    <span key={s.name} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                        {s.name}
                    </span>
                ))}
            </div>
        </div>
    );
}

function Donut({ data }: { data: { name: string; value: number; color: string }[] }) {
    const total = sum(data.map((d) => d.value));
    const r = 52, c = 2 * Math.PI * r;
    let offset = 0;

    return (
        <div className="flex flex-col items-center gap-5">
            <svg viewBox="0 0 140 140" className="h-40 w-40" role="img"
                aria-label={`Donut chart: ${data.map((d) => `${d.name} ${d.value}`).join(", ")}`}>
                <circle cx="70" cy="70" r={r} fill="none" stroke="#ebeef0" strokeWidth="16" />
                {data.map((d) => {
                    const len = (d.value / total) * c;
                    const el = (
                        <circle key={d.name} cx="70" cy="70" r={r} fill="none" stroke={d.color} strokeWidth="16"
                            strokeDasharray={`${Math.max(len - 2, 0)} ${c - Math.max(len - 2, 0)}`}
                            strokeDashoffset={-offset} transform="rotate(-90 70 70)" />
                    );
                    offset += len;
                    return el;
                })}
                <text x="70" y="68" textAnchor="middle" fontSize="20" fontWeight="600" fill="#566a7f">{num(total)}</text>
                <text x="70" y="85" textAnchor="middle" fontSize="10" fill="#a1acb8">jobs</text>
            </svg>
            <ul className="w-full space-y-2 text-[0.875rem] text-[#697a8d]">
                {data.map((d) => (
                    <li key={d.name} className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                            {d.name}
                        </span>
                        <span className="font-medium text-[#566a7f]">{num(d.value)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function HBars({ rows }: { rows: { name: string; value: number; color: string; note?: string }[] }) {
    const max = Math.max(...rows.map((r) => r.value));
    return (
        <ul className="space-y-4">
            {rows.map((r) => (
                <li key={r.name}>
                    <div className="mb-1.5 flex items-baseline justify-between text-[0.875rem]">
                        <span className="text-[#566a7f]">{r.name}</span>
                        <span className="text-[#697a8d]">
                            <span className="font-medium text-[#566a7f]">{num(r.value)}</span>
                            {r.note && <span className="ml-2 text-[#a1acb8]">{r.note}</span>}
                        </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#ebeef0]">
                        <div className="h-full rounded-full transition-[width] duration-500"
                            style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

/* ------------------------------------------------------------------ */
/* Page component                                                      */
/* ------------------------------------------------------------------ */

type CompanyRow = { id: string; name: string; jobs: number; applicants: number; hires: number; rate: number };

const companyColumns: Column<CompanyRow>[] = [
    {
        key: "name", header: "Company", sortable: true, value: (c) => c.name,
        cell: (c) => <span className="font-medium text-[#566a7f]">{c.name}</span>
    },
    { key: "jobs", header: "Jobs", sortable: true, align: "right", value: (c) => c.jobs },
    { key: "applicants", header: "Applicants", sortable: true, align: "right", value: (c) => c.applicants },
    { key: "hires", header: "Hires", sortable: true, align: "right", value: (c) => c.hires },
    {
        key: "rate", header: "Hire rate", sortable: true, align: "right", value: (c) => c.rate,
        cell: (c) => `${c.rate.toFixed(1)}%`
    },
];

export function ReportAnalytics() {
    const [range, setRange] = useState<RangeKey>("90d");
    const d = RANGES[range];

    const model = useMemo(() => {
        const applications = sum(d.applications);
        const jobs = sum(d.jobs);
        const hires = Math.round(applications * FUNNEL[4].ratio);

        const companies: CompanyRow[] = COMPANIES.map((c) => {
            const applicants = Math.max(1, Math.round(c.applicants * d.scale));
            const h = Math.round(c.hires * d.scale);
            return {
                id: c.id, name: c.name,
                jobs: Math.max(1, Math.round(c.jobs * d.scale)),
                applicants, hires: h, rate: (h / applicants) * 100,
            };
        });

        return {
            applications, jobs, hires, companies,
            funnel: FUNNEL.map((f) => ({
                name: f.stage, value: Math.round(applications * f.ratio), color: f.color,
                note: f.ratio === 1 ? undefined : `${Math.round(f.ratio * 100)}%`,
            })),
            industries: INDUSTRIES.map((i) => ({
                name: i.name, value: Math.round(i.value * d.scale), color: C.primary,
            })),
            status: [
                { name: "Open", value: Math.round(jobs * 0.52), color: C.success },
                { name: "Draft", value: Math.round(jobs * 0.13), color: C.warning },
                { name: "Closed", value: jobs - Math.round(jobs * 0.52) - Math.round(jobs * 0.13), color: "#8592a3" },
            ],
        };
    }, [d, range]);

    function exportCsv() {
        const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
        const lines = [
            [`JobSpring report`, d.label].map(esc).join(","),
            ["New users", d.signups].map(esc).join(","),
            ["Jobs posted", model.jobs].map(esc).join(","),
            ["Applications", model.applications].map(esc).join(","),
            ["Hires", model.hires].map(esc).join(","),
            "",
            ["Company", "Jobs", "Applicants", "Hires", "Hire rate %"].map(esc).join(","),
            ...model.companies.map((c) =>
                [c.name, c.jobs, c.applicants, c.hires, c.rate.toFixed(1)].map(esc).join(","),
            ),
        ];
        const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `jobspring-report-${range}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-[1.5rem] font-semibold text-[#566a7f]">Report &amp; Analytics</h1>
                    <p className="text-[0.9375rem] text-[#a1acb8]">Platform activity for the last {d.label}.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div role="group" aria-label="Date range" className="flex rounded-md bg-white p-1 shadow-[0_2px_6px_0_rgba(67,89,113,0.12)]">
                        {(Object.keys(RANGES) as RangeKey[]).map((k) => (
                            <button
                                key={k}
                                type="button"
                                aria-pressed={range === k}
                                onClick={() => setRange(k)}
                                className={`h-8 rounded px-3.5 text-[0.8125rem] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#696cff] ${range === k ? "bg-[#696cff] text-white" : "text-[#697a8d] hover:bg-[#696cff]/10 hover:text-[#696cff]"
                                    }`}
                            >
                                {RANGES[k].label}
                            </button>
                        ))}
                    </div>
                    <Button tone="primary" variant="outline" onClick={exportCsv}>Export CSV</Button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="New users" value={d.signups} delta={d.delta.users} />
                <Kpi label="Jobs posted" value={model.jobs} delta={d.delta.jobs} />
                <Kpi label="Applications" value={model.applications} delta={d.delta.applications} />
                <Kpi label="Hires" value={model.hires} delta={d.delta.hires} />
            </div>

            {/* Trend + status */}
            <div className="grid gap-6 xl:grid-cols-3">
                <Card title="Applications &amp; job postings" subtitle="Hover the chart for exact numbers" className="xl:col-span-2">
                    <LineChart
                        labels={d.labels}
                        series={[
                            { name: "Applications", color: C.primary, values: d.applications },
                            { name: "Jobs posted", color: C.info, values: d.jobs },
                        ]}
                    />
                </Card>
                <Card title="Jobs by status" subtitle={`Posted in the last ${d.label}`}>
                    <Donut data={model.status} />
                </Card>
            </div>

            {/* Funnel + industries */}
            <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Hiring funnel" subtitle="From application to hire">
                    <HBars rows={model.funnel} />
                </Card>
                <Card title="Jobs by industry" subtitle="Top industries by postings">
                    <HBars rows={model.industries} />
                </Card>
            </div>

            {/* Report table */}
            <DataTable
                title="Top hiring companies"
                columns={companyColumns}
                data={model.companies}
                rowKey={(c) => c.id}
                searchable={false}
                defaultPageSize={5}
                pageSizeOptions={[5, 10]}
            />
        </div>
    );
}