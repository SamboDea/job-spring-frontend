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
import ImportedItemsPanel from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftEducation } from "@/src/features/candidate/cvImport/type";
import { matchOption } from "@/src/features/candidate/cvImport/normalize";
import countryData from "@/src/data/countries.json";
import provinceData from "@/src/data/cambodia-provinces.json";
import majorData from "@/src/data/majors.json";
import LanguageLevelData from "@/src/data/languageLevel.json";

const countryOptions = countryData.map((c) => c.name);
const CITY_OPTIONS = provinceData.map((c) => c.name);
const majorOptionsJson = majorData.map((m) => m.name);
const languageLevelOptionsJson = LanguageLevelData.map((l) => l.name);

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

const keyOf = (e: { institution?: string; startDate?: string }) =>
    `${e.institution}|${String(e.startDate ?? "").slice(0, 10)}`.toLowerCase().trim();

export default function EducationSection() {
    const { current } = useCandidate();
    const { list: majorList, getMajorList } = useMajor();
    const candidateId = current?.candidateId;
    const { list: eduLevelList, getEducationLevels } = useEducationLevel();

    useEffect(() => {
        getEducationLevels().catch(() => { });
        getMajorList().catch(() => { });
    }, []);

    const educationLevelOptions = useMemo(
        () => eduLevelList.map((lvl) => lvl.name),
        [eduLevelList]
    );

    const majorOptions = useMemo(
        () => majorList.map((m) => m.name),
        [majorList]
    );

    const labelToId = useMemo(
        () => Object.fromEntries(eduLevelList.map((lvl) => [lvl.name, lvl.educationLevelId])),
        [eduLevelList]
    );


    const fields: EntryFieldConfig[] = [
        { name: "institution", label: "Institution", type: "text", gridSpan: 1 },
        {
            name: "educationLevel",
            label: "Education Level",
            type: "autocomplete",
            options: educationLevelOptions.length === 0 ? languageLevelOptionsJson : educationLevelOptions,
            gridSpan: 1,
        },
        {
            name: "majorName",
            label: "Major",
            type: "autocomplete",
            options: majorOptions.length === 0 ? majorOptionsJson : majorOptions,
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

    const entries = list.map((item) => ({
        ...item,
        id: item.educationId,
        educationLevel: item.educationLevelName ?? "",
    }));

    // ---------- CV import ----------
    const existingKeys = new Set(list.map(keyOf));

    // "Master's Degree" (from the CV) -> id of the matching level in your list
    const levelIdOf = (label: string): number | undefined => {
        const match = matchOption(educationLevelOptions, label);
        return match ? labelToId[match] : undefined;
    };

    const isInvalid = (i: DraftEducation) =>
        !i.institution || !i.startDate || !levelIdOf(i.educationLevel);

    const { items, busy, error, acceptOne, acceptAll, dismiss } = useImportActions<DraftEducation>(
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
    );

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel
                items={items}
                getTitle={(i) => i.institution}
                getSubtitle={(i) =>
                    [i.educationLevel, i.majorName].filter(Boolean).join(" · ") +
                    ` · ${i.startDate} – ${i.isCurrent ? "Present" : i.endDate ?? ""}`
                }
                isDuplicate={(i) => existingKeys.has(keyOf(i))}
                isInvalid={isInvalid}
                invalidText="Education level or date not matched. Add it manually below."
                disabled={!candidateId}
                busy={busy}
                error={error}
                onAdd={acceptOne}
                onAddAll={acceptAll}
                onDismiss={dismiss}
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