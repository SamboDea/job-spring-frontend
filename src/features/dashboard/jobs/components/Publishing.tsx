"use client";

import { useEffect, type ReactNode } from "react";
import { useFormikContext } from "formik";
import { Pencil } from "lucide-react";
import {
    AutocompleteFormField,
    DateField,
    SwitchFormField,
} from "@/src/components/common/AppFormField";
import { jobStatuses, visibilityOptions } from "@/src/constants/job-data";
import type { CreateJobValues } from "@/src/features/dashboard/jobs/types";

const StatusOptions = jobStatuses.map((s) => s.name);
const VisibilityOptions = visibilityOptions.map((v) => v.name);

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
        <div className="rounded-lg border border-gray-200">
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

    // Sensible defaults when the user chooses "Published"
    useEffect(() => {
        if (!published) return;
        if (!values.publishDate) setFieldValue("publishDate", todayLocal());
        if (!values.expirationDate && values.dateline) setFieldValue("expirationDate", values.dateline);
    }, [published]); // eslint-disable-line react-hooks/exhaustive-deps

    const salary =
        values.salaryType === "Negotiable"
            ? "Negotiable"
            : values.salaryMin && values.salaryMax
                ? `${values.salaryMin} - ${values.salaryMax} ${values.currency} / ${values.salaryType.toLowerCase().replace("ly", "")}`
                : "";

    return (
        <div className="space-y-8">
            {/* Publishing fields */}
            <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-800">Publishing Settings</h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <AutocompleteFormField
                        name="jobStatus"
                        label="Job Status"
                        options={StatusOptions}
                        multiple={false}
                    />
                    <AutocompleteFormField
                        name="visibility"
                        label="Visibility"
                        options={VisibilityOptions}
                        multiple={false}
                    />
                    <DateField name="publishDate" label="Publish Date" />
                    <DateField name="expirationDate" label="Expiration Date" />
                </div>

                <SwitchFormField name="featured" label="Featured job (highlighted in listings)" />

                <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                    {published
                        ? `This job will go live on ${formatDate(values.publishDate) || "the publish date"} and close on ${formatDate(values.expirationDate) || "the expiration date"}.`
                        : "Saved as a draft. Only you can see it, and it won't appear to candidates until you publish it."}
                </p>
            </div>

            {/* Review */}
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

                <Section title="Requirements" onEdit={() => onEdit(2)}>
                    <Row label="Education level" value={values.salaryMax} />
                    <Row label="Field of study" value={values.salaryMax} />
                    <Row label="Minimum experience" value={values.salaryMax} />
                    <Row label="Required skills" value={values.salaryMax} wide />
                    <Row label="Preferred skills" value={values.salaryMax} wide />
                    <Row label="Languages" value={values.salaryMax} wide />
                    <Row label="Other requirements" value={values.salaryMax} wide />
                </Section>

                <Section title="Salary & Compensation" onEdit={() => onEdit(3)}>
                    <Row label="Salary" value={salary} />
                    <Row label="Shown to candidates" value={values.salaryVisible ? "Yes" : "No"} />
                    <Row label="Additional benefits" value={values.additionalBenefits} wide />
                </Section>
            </div>
        </div>
    );
}