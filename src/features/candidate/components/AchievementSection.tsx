"use client";

import { useEffect } from "react";
import { DynamicEntrySection } from "@/src/components/candidate/DynamicEntrySection";
import { EntryFieldConfig } from "@/src/types/dynamic-entry";
import useAcheivement from "@/src/features/candidate/achievement/useAchievement";
import { AchievementPayload, AchievementRes } from "@/src/features/candidate/achievement/types";
import useCandidate from "../useCandidate";
import useUser from "@/src/features/users/useUser";
import { validationSchema } from "@/src/features/candidate/achievement/validation";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import { htmlToStructuredText } from "@/src/lib/utils";
import ImportedItemsPanel from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftAchievement } from "@/src/features/candidate/cvImport/type";

const fields: EntryFieldConfig[] = [
    { name: "title", label: "Achievement Title", type: "text", gridSpan: 2 },
    { name: "achievementDate", label: "Achievement Date", type: "date", gridSpan: 2 },
    { name: "description", label: "Description", type: "richtext", gridSpan: 2 },
];

const emptyValues: Omit<AchievementPayload, "candidateId" | "createdBy"> = {
    title: "",
    achievementDate: "",
    description: "",
};

const keyOf = (a: { title?: string; achievementDate?: string }) =>
    `${a.title}|${String(a.achievementDate ?? "").slice(0, 10)}`.toLowerCase().trim();

export default function AchievementSection() {
    const { current } = useCandidate();
    const { user } = useUser();
    const candidateId = current?.candidateId;
    const createdBy = user?.name ?? "1";

    const {
        list,
        loading,
        getAchievementByCandidateId,
        createAchievement,
        updateAchievement,
        deleteAchievement,
    } = useAcheivement();

    useEffect(() => {
        if (candidateId) {
            getAchievementByCandidateId(candidateId).catch(() => { });
        }
    }, [candidateId]);

    const entries = list.map((item) => ({
        ...item,
        id: item.achievementId,
    }));

    // ---------- CV import ----------
    const existingKeys = new Set(list.map(keyOf));
    const isInvalid = (a: DraftAchievement) => !a.title || !a.achievementDate;

    const { items, busy, error, acceptOne, acceptAll, dismiss,dismissAll } = useImportActions<DraftAchievement>(
        "achievements",
        async (item) => {
            if (!candidateId) throw new Error("Candidate not ready");
            const payload: AchievementRes = {
                achievementId: 0,
                candidateId: Number(candidateId),
                title: item.title,
                achievementDate: item.achievementDate,
                description: htmlToStructuredText(item.description),
                createdBy,
                createdDate: "",
            };
            await createAchievement(payload);
        },
        (item) => existingKeys.has(keyOf(item)),
    );

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel
                items={items}
                getTitle={(i) => i.title}
                getSubtitle={(i) => i.achievementDate}
                isDuplicate={(i) => existingKeys.has(keyOf(i))}
                isInvalid={isInvalid}
                invalidText="Date is missing. Add it manually below."
                disabled={!candidateId}
                busy={busy}
                error={error}
                onAdd={acceptOne}
                onAddAll={acceptAll}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />

            <DynamicEntrySection
                title="Achievements"
                entries={entries}
                fields={fields}
                validationSchema={validationSchema}
                emptyValues={emptyValues}
                getTitle={(e) => e.title}
                getSubtitle={(e) => e.description}
                getStartDate={(e) => e.achievementDate}
                onCreate={(values): Promise<void> => {
                    if (!candidateId) return Promise.resolve();
                    const payload: AchievementRes = {
                        achievementId: 0,
                        candidateId: Number(candidateId),
                        title: values.title,
                        achievementDate: values.achievementDate,
                        description: htmlToStructuredText(values.description),
                        createdBy,
                        createdDate: "",
                    };
                    return createAchievement(payload).then(() => undefined);
                }}
                onUpdate={(id, values): Promise<void> => {
                    if (!candidateId) return Promise.resolve();
                    const original = list.find((a) => a.achievementId === Number(id));
                    if (!original) return Promise.resolve();

                    const payload: AchievementRes = {
                        ...original,
                        title: values.title,
                        achievementDate: values.achievementDate,
                        description: values.description,
                    };
                    return updateAchievement(Number(id), payload).then(() => undefined);
                }}
                onDelete={(id): Promise<void> =>
                    deleteAchievement(id).then(() => undefined)
                }
            />
        </div>
    );
}