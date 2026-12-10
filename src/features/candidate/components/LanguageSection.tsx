"use client";

import { useEffect, useMemo } from "react";
import * as Yup from "yup";
import Swal from "sweetalert2";
import { DynamicEntrySection } from "@/src/components/candidate/DynamicEntrySection";
import { EntryFieldConfig } from "@/src/types/dynamic-entry";
import useLanguage from "@/src/features/candidate/languages/useLanguage";
import useLanguageLevel from "@/src/features/candidate/languageLevel/useLanguageLevel";
import useCandidate from "../useCandidate";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import ImportedItemsPanel, {
    ExtraField,
} from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftLanguage } from "@/src/features/candidate/cvImport/type";
import { matchOption } from "@/src/features/candidate/cvImport/normalize";

const LANGUAGE_OPTIONS = [
    "Khmer", "English", "Chinese (Mandarin)", "Vietnamese", "Japanese",
    "Korean", "French", "German", "Spanish", "Malay", "Indonesian",
];

const toOptions = (names: string[]) => names.map((n) => ({ value: n, label: n }));

const emptyValues = { name: "", level: "" };

const validationSchema = Yup.object({
    name: Yup.string().trim().required("Choose a language"),
    level: Yup.string().required("Choose a level"),
});

const normalize = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

export default function LanguageSection() {
    const { current } = useCandidate();
    const candidateId = current?.candidateId;

    const { list: languageLevelList, getLanguageLevel } = useLanguageLevel();
    const {
        list,
        loading,
        getLanguageByCandidateId,
        createLanguage,
        updateLanguage,
        deleteLanguage,
    } = useLanguage();

    useEffect(() => {
        getLanguageLevel();
    }, []);

    useEffect(() => {
        if (candidateId) getLanguageByCandidateId(candidateId);
    }, [candidateId]);

    const safeList = list ?? [];

    // null-safe: skip rows without a name or id
    const validLevels = useMemo(
        () =>
            (languageLevelList ?? []).filter(
                (lvl) => !!lvl && !!lvl.languageLevelName && lvl.languageLevelId != null
            ),
        [languageLevelList]
    );

    const levelOptions = useMemo(
        () => validLevels.map((lvl) => lvl.languageLevelName),
        [validLevels]
    );

    const levelLabelToId = useMemo(
        () => Object.fromEntries(validLevels.map((lvl) => [lvl.languageLevelName, lvl.languageLevelId])),
        [validLevels]
    );

    const fields: EntryFieldConfig[] = [
        { name: "name", label: "Language", type: "autocomplete", options: LANGUAGE_OPTIONS, freeSolo: true, gridSpan: 1 },
        { name: "level", label: "Proficiency level", type: "autocomplete", options: levelOptions, gridSpan: 1 },
    ];

    // DynamicEntrySection needs numeric ids and sorts them descending.
    // id = list.length - index keeps the server order and works with string/UUID languageIds.
    const entries = safeList.map((item, i) => ({
        ...item,
        id: safeList.length - i,
        name: item.languageName ?? "",
        level: item.languageLevelName ?? "",
    }));

    const findByEntryId = (id: number) => safeList[safeList.length - id];

    const showError = (text: string) => Swal.fire({ icon: "error", title: "Error", text });

    const isDuplicate = (name: string | null | undefined, ignoreLanguageId?: string) =>
        safeList.some(
            (l) =>
                l.languageId !== ignoreLanguageId &&
                normalize(l.languageName) === normalize(name)
        );

    const buildPayload = (values: Record<string, any>) => {
        const languageLevelId = levelLabelToId[values.level];
        if (!languageLevelId) {
            showError("Please select a valid proficiency level from the list.");
            return null;
        }
        return {
            candidateId: candidateId as number,
            languageName: String(values.name).trim(),
            languageLevelId,
        };
    };

    // ---------- CV import ----------
    const levelIdOf = (label?: string | null) => {
        if (!label) return undefined;
        const match = matchOption(levelOptions, label);
        return match ? levelLabelToId[match] : undefined;
    };

    const isInvalid = (i: DraftLanguage) =>
        !i.languageName?.trim() || !levelIdOf(i.proficiencyLevel);

    const {
        items,
        busy,
        error,
        acceptOne,
        acceptAll,
        dismiss,
        dismissAll,
        updateItem,
    } = useImportActions<DraftLanguage>(
        "languages",
        async (item) => {
            if (!candidateId) throw new Error("Candidate not ready");
            const languageLevelId = levelIdOf(item.proficiencyLevel);
            if (!languageLevelId) throw new Error(`Level "${item.proficiencyLevel}" not found`);
            const res = await createLanguage({
                candidateId,
                languageName: (item.languageName ?? "").trim(),
                languageLevelId,
            });
            if (!res) throw new Error(`Could not add ${item.languageName}`);
        },
        (item) => isDuplicate(item.languageName),
        async () => {
            if (candidateId) await getLanguageByCandidateId(candidateId);
        }, // onDone (4th)
        isInvalid, // 5th: "Add all" skips incomplete drafts
    );

    // Fields the user can complete inside the import panel
    const extraFields: ExtraField<DraftLanguage>[] = [
        {
            key: "languageName",
            label: "Language",
            required: true,
            options: (i) => {
                // keep a CV language that isn't in the list (your form is freeSolo)
                const base = toOptions(LANGUAGE_OPTIONS);
                const name = i.languageName?.trim();
                return name && !LANGUAGE_OPTIONS.includes(name)
                    ? [{ value: name, label: name }, ...base]
                    : base;
            },
            getValue: (i) => i.languageName?.trim() ?? "",
        },
        {
            key: "proficiencyLevel",
            label: "Proficiency level",
            required: true,
            options: toOptions(levelOptions),
            // matched option, or blank if the CV text didn't match
            getValue: (i) => matchOption(levelOptions, i.proficiencyLevel ?? "") ?? "",
        },
    ];

    const handleFieldChange = (index: number, key: string, value: string) => {
        updateItem(index, { [key]: value } as Partial<DraftLanguage>);
    };

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel<DraftLanguage>
                items={items}
                getTitle={(i) => i.languageName ?? ""}
                getSubtitle={(i) => i.proficiencyLevel ?? ""}
                isDuplicate={(i) => isDuplicate(i.languageName)}
                isInvalid={isInvalid}
                invalidText="Language or level not matched. Select them below."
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
                title="Languages"
                entries={entries}
                fields={fields}
                validationSchema={validationSchema}
                emptyValues={emptyValues}
                getTitle={(e) => e.name}
                getSubtitle={(e) => e.level}
                onCreate={async (values) => {
                    if (!candidateId) return;
                    if (isDuplicate(values.name)) {
                        await showError("This language is already added.");
                        return;
                    }
                    const payload = buildPayload(values);
                    if (!payload) return;

                    const res = await createLanguage(payload);
                    if (res) await getLanguageByCandidateId(candidateId);
                }}
                onUpdate={async (id, values) => {
                    if (!candidateId) return;
                    const target = findByEntryId(id);
                    if (!target) return;
                    if (isDuplicate(values.name, target.languageId)) {
                        await showError("This language is already added.");
                        return;
                    }
                    const payload = buildPayload(values);
                    if (!payload) return;

                    const res = await updateLanguage(candidateId, target.languageId, payload);
                    if (res) await getLanguageByCandidateId(candidateId);
                }}
                onDelete={async (id) => {
                    if (!candidateId) return;
                    const target = findByEntryId(id);
                    if (!target) return;

                    const res = await deleteLanguage(candidateId, target.languageId);
                    if (res !== null) await getLanguageByCandidateId(candidateId);
                }}
            />
        </div>
    );
}