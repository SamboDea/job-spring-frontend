"use client";

import { useEffect, useRef } from "react";
import * as Yup from "yup";
import { DynamicEntrySection } from "@/src/components/candidate/DynamicEntrySection";
import { EntryFieldConfig } from "@/src/types/dynamic-entry";
import useReference from "@/src/features/candidate/reference/useReference";
import { ReferencePayload } from "@/src/features/candidate/reference/types";
import useCandidate from "../useCandidate";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import useUser from "../../users/useUser";
import ImportedItemsPanel, {
    ExtraField,
} from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftReference } from "@/src/features/candidate/cvImport/type";

const emptyValues = {
    fullName: "",
    position: "",
    companyName: "",
    email: "",
    phoneNumber: "",
};

const validationSchema = Yup.object({
    fullName: Yup.string().trim().required("Full name is required"),
    position: Yup.string().trim().required("Position is required"),
    companyName: Yup.string().trim().required("Company is required"),
    email: Yup.string().trim().email("Invalid email").required("Email is required"),
    phoneNumber: Yup.string()
        .trim()
        .matches(/^[0-9+\-\s]{8,15}$/, "Invalid phone number")
        .required("Phone number is required"),
});

const fields: EntryFieldConfig[] = [
    { name: "fullName", label: "Full Name", type: "text", gridSpan: 1 },
    { name: "position", label: "Position", type: "text", gridSpan: 1 },
    { name: "companyName", label: "Company", type: "text", gridSpan: 1 },
    { name: "email", label: "Email", type: "email", gridSpan: 1 },
    { name: "phoneNumber", label: "Phone Number", type: "text", gridSpan: 1 },
];

const keyOf = (r: { fullName?: string | null; email?: string | null }) =>
    `${r.fullName ?? ""}|${r.email ?? ""}`.toLowerCase().trim();

// Same rules as the form: every field is required
const isInvalid = (r: DraftReference) => !validationSchema.isValidSync(r);

export default function ReferenceSection() {
    const { user } = useUser();
    const { current } = useCandidate();
    const candidateId = current?.candidateId;

    const {
        list,
        loading,
        getReferenceByCandidateId,
        createReference,
        updateReference,
        deleteReference,
    } = useReference();

    const fetchedFor = useRef<number | null>(null);

    useEffect(() => {
        if (!candidateId) return;
        if (fetchedFor.current === candidateId) return;
        fetchedFor.current = candidateId;
        getReferenceByCandidateId(candidateId).catch(() => {
            fetchedFor.current = null;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [candidateId]);

    const reload = async () => {
        if (!candidateId) return;
        try {
            await getReferenceByCandidateId(candidateId);
        } catch {
            // handled in the request layer
        }
    };

    const safeList = Array.isArray(list) ? list : [];

    const entries = safeList.map((item) => ({
        ...item,
        id: item.referenceId,
    }));

    // ---------- CV import ----------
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
    } = useImportActions<DraftReference>(
        "references",
        async (item) => {
            if (!candidateId) throw new Error("Candidate not ready");
            await createReference(candidateId, {
                ...item,
                fullName: (item.fullName ?? "").trim(),
                position: (item.position ?? "").trim(),
                companyName: (item.companyName ?? "").trim(),
                email: (item.email ?? "").trim(),
                phoneNumber: (item.phoneNumber ?? "").trim(),
                candidateId,
                createdBy: user?.name ?? "",
            } as ReferencePayload);
        },
        (item) => existingKeys.has(keyOf(item)),
        reload, // onDone (4th)
        isInvalid, // 5th: "Add all" skips incomplete drafts
    );

    // Fields the user can complete inside the import panel
    const extraFields: ExtraField<DraftReference>[] = [
        { key: "fullName", label: "Full name", type: "text", required: true, getValue: (i) => i.fullName ?? "" },
        { key: "position", label: "Position", type: "text", required: true, getValue: (i) => i.position ?? "" },
        { key: "companyName", label: "Company", type: "text", required: true, getValue: (i) => i.companyName ?? "" },
        { key: "email", label: "Email", type: "email", required: true, getValue: (i) => i.email ?? "" },
        { key: "phoneNumber", label: "Phone number", type: "text", required: true, getValue: (i) => i.phoneNumber ?? "" },
    ];

    const handleFieldChange = (index: number, key: string, value: string) => {
        updateItem(index, { [key]: value } as Partial<DraftReference>);
    };

    return (
        <div>
            <LoadingOverlay show={loading} />

            <ImportedItemsPanel<DraftReference>
                items={items}
                getTitle={(i) => i.fullName ?? ""}
                getSubtitle={(i) =>
                    [[i.position, i.companyName].filter(Boolean).join(" at "), i.email, i.phoneNumber]
                        .filter(Boolean)
                        .join(" · ")
                }
                isDuplicate={(i) => existingKeys.has(keyOf(i))}
                isInvalid={isInvalid}
                invalidText="Some fields are missing or invalid. Complete them below."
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
                title="References"
                entries={entries}
                fields={fields}
                validationSchema={validationSchema}
                emptyValues={emptyValues}
                getTitle={(e) => e.fullName}
                getSubtitle={(e) =>
                    [
                        [e.position, e.companyName].filter(Boolean).join(" at "),
                        [e.email, e.phoneNumber].filter(Boolean).join(" · "),
                    ]
                        .filter(Boolean)
                        .join("\n")
                }
                onCreate={async (values) => {
                    if (!candidateId) return;
                    await createReference(candidateId, {
                        ...values,
                        candidateId,
                        createdBy: user?.name ?? "",
                    } as ReferencePayload);
                    await reload();
                }}
                onUpdate={async (id, values) => {
                    if (!candidateId) return;
                    const existing = safeList.find((r) => r.referenceId === id);
                    await updateReference(id, {
                        ...values,
                        candidateId,
                        createdBy: existing?.createdBy ?? "",
                    } as ReferencePayload);
                    await reload();
                }}
                onDelete={async (id) => {
                    await deleteReference(id);
                    await reload();
                }}
            />
        </div>
    );
}