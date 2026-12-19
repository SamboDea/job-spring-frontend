"use client";

import { useEffect, type ReactNode } from "react";
import { useFormikContext } from "formik";
import { Pencil } from "lucide-react";
import type { CreateJobValues } from "@/src/features/dashboard/jobs/types";
import { formatSalaryRange, type Currency } from "@/src/lib/utils";

const stripHtml = (v?: string) =>
    (v ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const formatDate = (v?: string) =>
    v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

const todayLocal = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

function Section({
    title,
    onEdit,
    children,
}: {
    title: string;
    onEdit: () => void;
    children: ReactNode;
}) {
    return (
        <div className="rounded-[6px] border border-gray-200">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-2.5">
                <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
                <button
                    type="button"
                    onClick={onEdit}
                    className="flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-[#14533f] hover:bg-[#14533f]/5"
                >
                    <Pencil className="h-3 w-3" />
                    Edit
                </button>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 p-4 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
        </div>
    );
}

function Row({
    label,
    value,
    wide,
}: {
    label: string;
    value?: string | string[] | number | null;
    wide?: boolean;
}) {
    const empty = value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length);

    return (
        <div className={wide ? "sm:col-span-2 lg:col-span-3" : ""}>
            <dt className="text-xs text-gray-500">{label}</dt>
            <dd className="mt-0.5 text-sm text-gray-900">
                {empty ? (
                    <span className="text-gray-400">Not set</span>
                ) : Array.isArray(value) ? (
                    <span className="flex flex-wrap gap-1.5">
                        {value.map((v) => (
                            <span key={v} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700">
                                {v}
                            </span>
                        ))}
                    </span>
                ) : (
                    value
                )}
            </dd>
        </div>
    );
}

export default function Publishing({ onEdit }: { onEdit: (step: number) => void }) {
    const { values, setFieldValue } = useFormikContext<CreateJobValues>();
    const published = values.jobStatus === "Published";
    const PERIOD: Record<string, string> = { Monthly: "month", Daily: "day", Hourly: "hour" };
    const currency: Currency = values.currency === "KHR" ? "KHR" : "USD";

    // Sensible defaults when the user chooses "Published"
    useEffect(() => {
        if (!published) return;
        if (!values.publishDate) setFieldValue("publishDate", todayLocal());
        if (!values.expirationDate && values.dateline) setFieldValue("expirationDate", values.dateline);
    }, [published]); // eslint-disable-line react-hooks/exhaustive-deps

    const salary =
    values.salaryType === "Negotiable"
        ? "Negotiable"
        : formatSalaryRange(values.salaryMin, values.salaryMax, currency, PERIOD[values.salaryType]);

    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-800">Review your job post</h3>

                <Section title="Basic Info" onEdit={() => onEdit(0)}>
                    <Row label="Job title" value={values.jobTitle} />
                    <Row label="Industry" value={values.industry} />
                    <Row label="Employment type" value={values.employmentType} />
                    <Row label="Work mode" value={values.workMode} />
                    <Row label="Phone" value={values.contactNumber} />
                    <Row label="Email" value={values.email} />
                    <Row label="Province" value={values.province} />
                    <Row label="Khan" value={values.khan} />
                    <Row label="Application deadline" value={formatDate(values.dateline)} />
                    <Row label="Location" value={values.location} wide />
                </Section>

                <Section title="Description" onEdit={() => onEdit(1)}>
                    <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-gray-500">Job description</dt>
                        <dd className="mt-0.5 line-clamp-4 text-sm text-gray-900">
                            {stripHtml(values.description) || <span className="text-gray-400">Not set</span>}
                        </dd>
                    </div>
                </Section>

                <Section title="Requirements" onEdit={() => onEdit(1)}>
                    <div className="sm:col-span-2 lg:col-span-3">
                        <dt className="text-xs text-gray-500">Job description</dt>
                        <dd className="mt-0.5 line-clamp-4 text-sm text-gray-900">
                            {stripHtml(values.requirements) || <span className="text-gray-400">Not set</span>}
                        </dd>
                    </div>
                </Section>

                <Section title="Salary & Compensation" onEdit={() => onEdit(2)}>
                    <Row label="Salary" value={salary} />
                    <Row label="Shown to candidates" value={values.salaryVisible ? "Yes" : "No"} />
                    <Row label="Additional benefits" value={values.additionalBenefits} wide />
                </Section>
            </div>
        </div>
    );
}