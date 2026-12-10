"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Formik, Form } from "formik";
import { Box, Stack, Typography, Button, Chip, CircularProgress } from "@mui/material";
import { AutocompleteFormField } from "@/src/components/common/AppFormField";
import useSkill from "../skills/useSkill";
import useCandidate from "../useCandidate";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import ImportedItemsPanel from "@/src/features/candidate/components/ImportedItemsPanel";
import useImportActions from "@/src/features/candidate/cvImport/useImportAction";
import type { DraftSkill } from "@/src/features/candidate/cvImport/type";

interface SkillFormValues {
    skills: string[];
}

const normalize = (name: string) => name.trim().toLowerCase();

export default function SkillSection() {

    const { list, candidateSkills: candidateSkillList, loading, getSkills, getCandidateSkills, createSkill, deleteCandidateSkill } = useSkill();
    const { current } = useCandidate();
    const candidateId = current?.candidateId;
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false);

    const candidateSkills: string[] = useMemo(
        () => candidateSkillList.map((s) => s.skillName),
        [candidateSkillList]
    );

    useEffect(() => {
        getSkills();
    }, []);

    useEffect(() => {
        if (candidateId) getCandidateSkills(candidateId);
    }, [candidateId]);

    const skillOptions = useMemo(() => {
        const seen = new Map<string, string>();
        list.forEach((s) => {
            const key = normalize(s.skillName);
            if (key && !seen.has(key)) seen.set(key, s.skillName.trim());
        });
        return [...seen.values()];
    }, [list]);

    const initialValues: SkillFormValues = { skills: candidateSkills };

    // ---------- CV import ----------
    const existingSkills = new Set(candidateSkills.map(normalize));
    const isDup = (s: DraftSkill) => existingSkills.has(normalize(s.skillName));

    const { items, busy, error, acceptOne, acceptAll, dismiss, dismissAll } = useImportActions<DraftSkill>(
        "skills",
        async (item) => {
            if (!candidateId) throw new Error("Candidate not ready");
            const res = await createSkill({ skillName: item.skillName.trim(), createdBy: candidateId });
            if (!res) throw new Error(`Could not add ${item.skillName}`);
        },
        isDup,
        async () => {
            if (candidateId) await getCandidateSkills(candidateId);
        },
    );

    const handleSubmit = async (values: SkillFormValues) => {
        if (!candidateId || savingRef.current) return;

        const uniqueAfter = new Map<string, string>();
        values.skills.forEach((name) => {
            const key = normalize(name);
            if (key && !uniqueAfter.has(key)) uniqueAfter.set(key, name.trim());
        });

        const beforeSet = new Set(candidateSkills.map(normalize));

        const removed = candidateSkillList.filter((s) => !uniqueAfter.has(normalize(s.skillName)));
        const added = [...uniqueAfter.entries()]
            .filter(([key]) => !beforeSet.has(key))
            .map(([, name]) => name);

        savingRef.current = true;
        setSaving(true);
        let failed = false;
        try {
            for (const skill of removed) {
                await deleteCandidateSkill(candidateId, skill.skillId);
            }

            for (const name of added) {
                const res = await createSkill({ skillName: name, createdBy: candidateId });
                if (!res) failed = true;
            }

            await getCandidateSkills(candidateId);
            if (!failed) {
                setEditing(false);
            }
        } finally {
            savingRef.current = false;
            setSaving(false);
        }
    };

    return (
        <Box>
            <LoadingOverlay show={saving} />

            <ImportedItemsPanel
                title="Skills imported from your CV"
                items={items}
                getTitle={(i) => i.skillName}
                isDuplicate={isDup}
                disabled={!candidateId}
                busy={busy}
                error={error}
                onAdd={acceptOne}
                onAddAll={acceptAll}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />

            <Formik initialValues={initialValues} enableReinitialize onSubmit={handleSubmit}>
                {({ values, resetForm, submitForm }) => (
                    <Form>
                        <Stack spacing={2}>
                            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "16px", color: "#696CFF" }}>
                                    Skills
                                </Typography>
                                {!editing ? (
                                    <Button
                                        size="small"
                                        onClick={() => setEditing(true)}
                                        sx={{ color: "#696CFF", background: "none", textTransform: "none" }}
                                    >
                                        Edit
                                    </Button>
                                ) : (
                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            size="small"
                                            onClick={() => {
                                                resetForm();
                                                setEditing(false);
                                            }}
                                            disabled={saving}
                                            sx={{ color: "#696CFF" }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            size="small"
                                            onClick={submitForm}
                                            disabled={saving || loading}
                                            sx={{ background: "#696CFF", color: "#ffffff", marginBottom: 0 }}
                                        >
                                            Save
                                        </Button>
                                    </Stack>
                                )}
                            </Stack>

                            {loading && list.length === 0 ? (
                                <CircularProgress size={20} />
                            ) : editing ? (
                                <AutocompleteFormField
                                    name="skills"
                                    label="Skills"
                                    options={skillOptions}
                                    multiple
                                    freeSolo
                                />
                            ) : values.skills.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                    No skills added yet.
                                </Typography>
                            ) : (
                                <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1 }}>
                                    {values.skills.map((skill) => (
                                        <Chip
                                            key={skill}
                                            label={skill}
                                            size="small"
                                            sx={{ bgcolor: "#82E14F", fontSize: "15px", color: "#ffffff", fontWeight: 500, padding: "16px 10px" }}
                                        />
                                    ))}
                                </Stack>
                            )}
                        </Stack>
                    </Form>
                )}
            </Formik>
        </Box>
    );
}