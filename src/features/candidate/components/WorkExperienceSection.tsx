"use client";

import { useEffect } from "react";
import { DynamicEntrySection } from "@/src/components/candidate/DynamicEntrySection";
import { EntryFieldConfig } from "@/src/types/dynamic-entry";
import useWorkExperience from "@/src/features/candidate/work-experience/useWorkExperience";
import { WorkExperiencePayload } from "@/src/features/candidate/work-experience/types";
import useUser from "../../users/useUser";
import { validationSchema } from "../work-experience/validation";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import ImportedItemsPanel, {
    ExtraField,
} from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftWorkExperience } from "@/src/features/candidate/cvImport/type";
import countryData from "@/src/data/countries.json";
import provinceData from "@/src/data/cambodia-provinces.json";

const COUNTRY_OPTIONS = countryData.map((c) => c.name);
const CITY_OPTIONS = provinceData.map((c) => c.name);

const toOptions = (names: string[]) => names.map((n) => ({ value: n, label: n }));

// keep a CV value that isn't in the list, so it isn't lost
const withCurrent = (base: string[], current?: string | null) => {
    const v = current?.trim();
    return v && !base.includes(v)
        ? [{ value: v, label: v }, ...toOptions(base)]
        : toOptions(base);
};

// <input type="date"> needs yyyy-MM-dd
const toDateInput = (v?: string | null) => (v ? String(v).slice(0, 10) : "");

const fields: EntryFieldConfig[] = [
    { name: "jobTitle", label: "Job Title", type: "text", gridSpan: 1 },
    { name: "companyName", label: "Company Name", type: "text", gridSpan: 1 },
    { name: "country", label: "Country", type: "autocomplete", options: COUNTRY_OPTIONS, gridSpan: 1 },
    { name: "city", label: "City", type: "autocomplete", options: CITY_OPTIONS, gridSpan: 1 },
    { name: "startDate", label: "Start Date", type: "date", gridSpan: 1 },
    {
        name: "endDate",
        label: "End Date",
        type: "date",
        gridSpan: 1,
        disableWhen: (values) => !!values.isCurrent,
    },
    { name: "isCurrent", label: "I currently work here", type: "checkbox", gridSpan: 2 },
    { name: "jobResponsibility", label: "Job Responsibilities", type: "richtext", gridSpan: 2 },
];

const emptyValues: Omit<WorkExperiencePayload, "candidateId"> = {
    jobTitle: "",
    companyName: "",
    country: null,
    city: null,
    startDate: "",
    endDate: null,
    isCurrent: false,
    jobResponsibility: null,
};

const keyOf = (w: {
    jobTitle?: string | null;
    companyName?: string | null;
    startDate?: string | null;
}) =>
    `${w.jobTitle ?? ""}|${w.companyName ?? ""}|${String(w.startDate ?? "").slice(0, 10)}`
        .toLowerCase()
        .trim();

const isInvalid = (i: DraftWorkExperience) =>
    !i.jobTitle?.trim() ||
    !i.companyName?.trim() ||
    !toDateInput(i.startDate) ||
    (!i.isCurrent && !toDateInput(i.endDate));

export default function WorkExperienceSection({ candidateId }: { candidateId?: number }) {
    const { user } = useUser();
    const createdBy = user?.name;

    const {
        list,
        loading,
        getWorkExperiencesByCandidateId,
        createWorkExperience,
        updateWorkExperience,
        deleteWorkExperience,
    } = useWorkExperience();

    useEffect(() => {
        if (candidateId) {
            getWorkExperiencesByCandidateId(candidateId).catch(() => { });
        }
    }, [candidateId]);

    const safeList = list ?? [];

    const entries = safeList.map((item) => ({ ...item, id: item.workExperienceId }));

    const existingKeys = new Set(safeList.map(keyOf));

    const {
        items,
        busy,
        error,
        acceptOne,
        acceptAll,
        dismiss,
        dismissAll,
        updateItem,
    } = useImportActions<DraftWorkExperience>(
        "workExperiences",
        (item) =>
            createWorkExperience({
                ...item,
                startDate: toDateInput(item.startDate),
                endDate: item.isCurrent ? null : toDateInput(item.endDate) || null,
                candidateId,
                createdBy,
            } as WorkExperiencePayload),
        (item) => existingKeys.has(keyOf(item)),
        undefined, // onDone (4th)
        isInvalid, // 5th: "Add all" skips incomplete drafts
    );

    // Fields the user can complete inside the import panel
    const extraFields: ExtraField<DraftWorkExperience>[] = [
        {
            key: "country",
            label: "Country",
            options: (i) => withCurrent(COUNTRY_OPTIONS, i.country),
            getValue: (i) => i.country ?? "",
        },
        {
            key: "city",
            label: "City",
            options: (i) => withCurrent(CITY_OPTIONS, i.city),
            getValue: (i) => i.city ?? "",
        },
        {
            key: "startDate",
            label: "Start date",
            type: "date",
            required: true,
            getValue: (i) => toDateInput(i.startDate),
        },
        {
            key: "endDate",
            label: "End date",
            type: "date",
            required: true,
            isVisible: (i) => !i.isCurrent,
            getValue: (i) => toDateInput(i.endDate),
        },
    ];

    const handleFieldChange = (index: number, key: string, value: string) => {
        // empty optional values become null, not ""
        const v = ["endDate", "country", "city"].includes(key) ? value || null : value;
        updateItem(index, { [key]: v } as Partial<DraftWorkExperience>);
    };

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel<DraftWorkExperience>
                items={items}
                getTitle={(i) => i.jobTitle ?? ""}
                getSubtitle={(i) =>
                    `${i.companyName ?? ""} · ${i.startDate ?? ""} – ${i.isCurrent ? "Present" : i.endDate ?? ""}`
                }
                isDuplicate={(i) => existingKeys.has(keyOf(i))}
                isInvalid={isInvalid}
                invalidText="Job title, company or dates are missing. Complete them below."
                extraFields={extraFields}
                onFieldChange={handleFieldChange}
                disabled={!candidateId}
                busy={busy}
                error={error}
                onAdd={acceptOne}
                onAddAll={acceptAll}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />

            <DynamicEntrySection
                title="Work Experience"
                entries={entries}
                fields={fields}
                validationSchema={validationSchema}
                emptyValues={emptyValues}
                getTitle={(e) => e.jobTitle}
                getSubtitle={(e) => e.companyName}
                getStartDate={(e) => e.startDate}
                getEndDate={(e) => e.endDate}
                getIsCurrent={(e) => e.isCurrent}
                onCreate={(values) => {
                    if (!candidateId) return Promise.resolve();
                    return createWorkExperience(
                        { ...values, candidateId, createdBy } as WorkExperiencePayload,
                    ).then(() => { });
                }}
                onUpdate={(id, values) => updateWorkExperience(id, values).then(() => { })}
                onDelete={(id) => deleteWorkExperience(id)}
            />
        </div>
    );
}