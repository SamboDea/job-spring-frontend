"use client";

import { useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import { DynamicEntrySection } from "@/src/components/candidate/DynamicEntrySection";
import { EntryFieldConfig } from "@/src/types/dynamic-entry";
import useEducation from "@/src/features/candidate/education/useEducation";
import { EducationPayload } from "@/src/features/candidate/education/types";
import useCandidate from "../useCandidate";
import { validationSchema } from "@/src/features/candidate/education/validation";
import useEducationLevel from "../educattion-level/useEducationLevel";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import useMajor from "../major/useMajor";
import ImportedItemsPanel, {
    ExtraField,
} from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftEducation } from "@/src/features/candidate/cvImport/type";
import { matchOption } from "@/src/features/candidate/cvImport/normalize";
import countryData from "@/src/data/countries.json";
import provinceData from "@/src/data/cambodia-provinces.json";
import majorData from "@/src/data/majors.json";
import EducationLevelData from "@/src/data/education-level.json";

type EduLevel = { educationLevelId: number; name: string };

const countryOptions = countryData.map((c) => c.name);
const CITY_OPTIONS = provinceData.map((c) => c.name);
const majorOptionsJson = majorData.map((m) => m.name);

const toOptions = (names: string[]) => names.map((n) => ({ value: n, label: n }));

// <input type="date"> needs yyyy-MM-dd
const toDateInput = (v?: string | null) => (v ? String(v).slice(0, 10) : "");

const emptyValues = {
    institution: "",
    educationLevel: "",
    majorName: "",
    country: "",
    city: "",
    startDate: "",
    endDate: null as string | null,
    isCurrent: false,
};

const keyOf = (e: { institution?: string | null; startDate?: string | null }) =>
    `${e.institution ?? ""}|${String(e.startDate ?? "").slice(0, 10)}`.toLowerCase().trim();

export default function EducationSection() {
    const { current } = useCandidate();
    const { list: majorList, getMajorList } = useMajor();
    const candidateId = current?.candidateId;
    const { list: eduLevelList, getEducationLevels } = useEducationLevel();

    useEffect(() => {
        getEducationLevels().catch((e) => console.error("education levels failed:", e));
        getMajorList().catch((e) => console.error("majors failed:", e));
    }, []);

    // ---------- Lookup data (null-safe, with JSON fallback) ----------
    const eduLevels: EduLevel[] = useMemo(() => {
        const fromApi: EduLevel[] = (eduLevelList ?? [])
            .filter((l) => !!l && !!l.name && l.educationLevelId != null)
            .map((l) => ({ educationLevelId: l.educationLevelId, name: l.name }));

        return fromApi.length > 0 ? fromApi : (EducationLevelData as EduLevel[]);
    }, [eduLevelList]);

    const educationLevelOptions = useMemo(
        () => eduLevels.map((l) => l.name),
        [eduLevels]
    );

    const labelToId = useMemo(
        () => Object.fromEntries(eduLevels.map((l) => [l.name, l.educationLevelId])),
        [eduLevels]
    );

    const majorOptions = useMemo(() => {
        const fromApi = (majorList ?? [])
            .map((m) => m?.name)
            .filter((n): n is string => !!n);
        return fromApi.length > 0 ? fromApi : majorOptionsJson;
    }, [majorList]);

    // ---------- Main form fields ----------
    const fields: EntryFieldConfig[] = [
        { name: "institution", label: "Institution", type: "text", gridSpan: 1 },
        {
            name: "educationLevel",
            label: "Education Level",
            type: "autocomplete",
            options: educationLevelOptions,
            gridSpan: 1,
        },
        {
            name: "majorName",
            label: "Major",
            type: "autocomplete",
            options: majorOptions,
            gridSpan: 1,
        },
        {
            name: "country",
            label: "Country",
            type: "autocomplete",
            options: countryOptions,
            gridSpan: 1,
        },
        {
            name: "city",
            label: "City",
            type: "autocomplete",
            options: CITY_OPTIONS,
            freeSolo: true,
            gridSpan: 1,
        },
        { name: "startDate", label: "Start Date", type: "date", gridSpan: 1 },
        {
            name: "endDate",
            label: "End Date",
            type: "date",
            gridSpan: 1,
            disableWhen: (values) => !!values.isCurrent,
        },
        { name: "isCurrent", label: "I currently study here", type: "checkbox", gridSpan: 2 },
    ];

    const {
        list,
        loading,
        getEducationsByCandidateId,
        createEducation,
        updateEducation,
        deleteEducation,
    } = useEducation();

    useEffect(() => {
        if (candidateId) {
            getEducationsByCandidateId(candidateId).catch(() => { });
        }
    }, [candidateId]);

    const safeList = list ?? [];

    const entries = safeList.map((item) => ({
        ...item,
        id: item.educationId,
        educationLevel: item.educationLevelName ?? "",
    }));

    // ---------- CV import ----------
    const existingKeys = new Set(safeList.map(keyOf));

    // "Master's Degree" (from the CV) -> id of the matching level in your list
    const levelIdOf = (label?: string | null): number | undefined => {
        if (!label) return undefined;
        const match = matchOption(educationLevelOptions, label);
        return match ? labelToId[match] : undefined;
    };

    // Same rules as the form (Yup) + the level must resolve to an id
    const isInvalid = (i: DraftEducation) =>
        !levelIdOf(i.educationLevel) || !validationSchema.isValidSync(i);

    const {
        items,
        busy,
        error,
        acceptOne,
        acceptAll,
        dismiss,
        dismissAll,
        updateItem,
    } = useImportActions<DraftEducation>(
        "educations",
        async (item) => {
            const educationLevelId = levelIdOf(item.educationLevel);
            if (!educationLevelId) throw new Error(`Education level "${item.educationLevel}" not found`);
            const { educationLevel, ...rest } = item;
            await createEducation({
                ...rest,
                educationLevelId,
                candidateId,
            } as EducationPayload);
        },
        (item) => existingKeys.has(keyOf(item)),
        undefined, // onDone (4th) - e.g. () => getEducationsByCandidateId(candidateId!)
        isInvalid, // 5th: "Add all" skips incomplete drafts
    );

    // Fields the user can complete inside the import panel
    const extraFields: ExtraField<DraftEducation>[] = [
        {
            key: "educationLevel",
            label: "Education level",
            required: true,
            options: toOptions(educationLevelOptions),
            // matched option, or blank if the CV text didn't match
            getValue: (i) => matchOption(educationLevelOptions, i.educationLevel ?? "") ?? "",
        },
        {
            key: "majorName",
            label: "Major",
            required: true,
            options: toOptions(majorOptions),
            getValue: (i) => i.majorName ?? "",
        },
        {
            key: "country",
            label: "Country",
            required: true,
            options: toOptions(countryOptions),
            getValue: (i) => i.country ?? "",
        },
        {
            key: "city",
            label: "City",
            required: true,
            options: (i) => {
                // keep a CV city that isn't in the province list (your form is freeSolo)
                const base = toOptions(CITY_OPTIONS);
                return i.city && !CITY_OPTIONS.includes(i.city)
                    ? [{ value: i.city, label: i.city }, ...base]
                    : base;
            },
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
        // cleared end date must be null, not "", so Yup's nullable() works
        const v = key === "endDate" ? value || null : value;
        updateItem(index, { [key]: v } as Partial<DraftEducation>);
    };

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel<DraftEducation>
                items={items}
                getTitle={(i) => i.institution ?? ""}
                getSubtitle={(i) =>
                    [i.educationLevel, i.majorName].filter(Boolean).join(" · ") +
                    ` · ${i.startDate ?? ""} – ${i.isCurrent ? "Present" : i.endDate ?? ""}`
                }
                isDuplicate={(i) => existingKeys.has(keyOf(i))}
                isInvalid={isInvalid}
                invalidText="Some fields are missing or unmatched. Complete them below."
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
                title="Education"
                entries={entries}
                fields={fields}
                validationSchema={validationSchema}
                emptyValues={emptyValues}
                getTitle={(e) => e.institution}
                getSubtitle={(e) => e.majorName}
                getStartDate={(e) => e.startDate}
                getEndDate={(e) => e.endDate}
                getIsCurrent={(e) => e.isCurrent}
                onCreate={(values) => {
                    if (!candidateId) return Promise.resolve();
                    const { educationLevel, ...rest } = values;
                    const educationLevelId = labelToId[educationLevel];

                    if (!educationLevelId) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: "Please select a valid education level from the list.",
                        });
                        return Promise.resolve();
                    }

                    return createEducation({
                        ...rest,
                        educationLevelId,
                        candidateId,
                    } as EducationPayload).then(() => { });
                }}
                onUpdate={(id, values) => {
                    const { educationLevel, ...rest } = values;
                    const educationLevelId = labelToId[educationLevel];

                    if (!educationLevelId) {
                        Swal.fire({
                            icon: "error",
                            title: "Error",
                            text: "Please select a valid education level from the list.",
                        });
                        return Promise.resolve();
                    }

                    return updateEducation(id, {
                        ...rest,
                        educationLevelId,
                    } as EducationPayload).then(() => { });
                }}
                onDelete={(id) => deleteEducation(id)}
            />
        </div>
    );
}