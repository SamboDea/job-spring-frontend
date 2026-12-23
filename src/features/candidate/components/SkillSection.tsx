"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { FieldArray, getIn, useFormikContext } from "formik";
import { useState } from "react";
import useCandidate from "@/src/features/candidate/useCandidate";
import useSkill from "@/src/features/candidate/skills/useSkill";
import useSkillOptions from "@/src/features/candidate/skills/useSkillOptions";
import {
  createEmpty,
  toItem,
  type SkillItem,
} from "@/src/features/candidate/skills/mappers";

const DEFAULT_SKILLS = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Java",
  "Spring Boot",
  "PostgreSQL",
];

const normalize = (name: string) => name.trim().replace(/\s+/g, " ");
const keyOf = (name: string) => normalize(name).toLowerCase();

export default function SkillSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteCandidateSkill } = useSkill();
  const { names, reload } = useSkillOptions();
  const { values } = useFormikContext<Record<string, unknown>>();
  const [inputValue, setInputValue] = useState("");
  const [message, setMessage] = useState("");
  const [deletingIds, setDeletingIds] = useState<SkillItem["skillId"][]>([]);

  const saved = (current?.skills ?? []).map(toItem);
  const pending: SkillItem[] = getIn(values, "skills") ?? [];
  const total = saved.length + pending.length;

  const added = new Set(
    [...saved, ...pending].map((s) => keyOf(s.skillName ?? "")),
  );
  // Defaults + skills created by any user, without duplicates
  const allSkills = Array.from(
    new Map([...DEFAULT_SKILLS, ...names].map((n) => [keyOf(n), n])).values(),
  );
  const options = allSkills.filter((o) => !added.has(keyOf(o)));

  const handleDelete = async (skillId: NonNullable<SkillItem["skillId"]>) => {
    if (!candidateId) return;
    setDeletingIds((ids) => [...ids, skillId]);
    try {
      await deleteCandidateSkill(candidateId, skillId);
    } finally {
      setDeletingIds((ids) => ids.filter((id) => id !== skillId));
    }
  };

  return (
    <FieldArray name="skills">
      {({ push, remove }) => {
        // Accepts one skill or a comma-separated list
        const addSkills = (raw: string) => {
          const seen = new Set(added);
          const duplicates: string[] = [];

          raw.split(",").forEach((part) => {
            const name = normalize(part);
            if (!name) return;

            if (seen.has(keyOf(name))) {
              duplicates.push(name);
              return;
            }

            seen.add(keyOf(name));
            // Use the standard spelling: "react" becomes "React"
            const match = allSkills.find((o) => keyOf(o) === keyOf(name));
            push(createEmpty(match ?? name));
          });

          setInputValue("");
          setMessage(
            duplicates.length ? `Already added: ${duplicates.join(", ")}` : "",
          );
        };

        return (
          <section className="flex flex-col gap-4 sm:gap-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-base font-semibold text-[#696CFF]">Skills</p>
              <span className="text-sm text-gray-500">{total} added</span>
            </div>

            <div className="flex items-start gap-2">
              <Autocomplete
                freeSolo
                fullWidth
                autoHighlight={false}
                size="small"
                options={options}
                onOpen={reload}
                value={null}
                inputValue={inputValue}
                onInputChange={(_, newValue) => {
                  if (newValue.includes(",")) {
                    addSkills(newValue);
                    return;
                  }
                  setInputValue(newValue);
                  setMessage("");
                }}
                onChange={(_, newValue) => {
                  if (newValue) addSkills(newValue);
                }}
                onKeyDown={(e) => {
                  // Stop Enter from submitting the whole form
                  if (e.key === "Enter") e.preventDefault();
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add skill"
                    placeholder="e.g. TypeScript"
                    helperText={message || "Press Enter or use a comma to add"}
                  />
                )}
              />
              <button
                type="button"
                onClick={() => addSkills(inputValue)}
                disabled={!inputValue.trim()}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#696CFF] px-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#5f61e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#696CFF] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
              >
                <AddRoundedIcon sx={{ fontSize: 18 }} />
                Add
              </button>
            </div>

            {total === 0 ? (
              <p className="rounded-md border border-dashed border-gray-300 px-4 py-5 text-center text-sm text-gray-500">
                No skills yet. Add your first skill above.
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {saved.map((s) => {
                  const isDeleting =
                    s.skillId != null && deletingIds.includes(s.skillId);

                  return (
                    <li
                      key={`saved-${s.id}`}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border border-transparent bg-[#696CFF]/10 px-3 py-1 text-sm font-medium text-[#696CFF] ${
                        isDeleting ? "opacity-50" : ""
                      }`}
                    >
                      <span className="truncate">{s.skillName}</span>
                      {s.skillId != null && candidateId && (
                        <button
                          type="button"
                          aria-label={`Delete ${s.skillName}`}
                          disabled={isDeleting}
                          onClick={() => handleDelete(s.skillId!)}
                          className="inline-flex cursor-pointer rounded-full p-0.5 transition hover:bg-[#696CFF]/20 disabled:cursor-wait"
                        >
                          {isDeleting ? (
                            <CircularProgress size={14} color="inherit" />
                          ) : (
                            <CloseRoundedIcon sx={{ fontSize: 14 }} />
                          )}
                        </button>
                      )}
                    </li>
                  );
                })}

                {pending.map((s, index) => (
                  <li
                    key={`pending-${s.id}`}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-dashed border-[#696CFF]/50 bg-white px-3 py-1 text-sm font-medium text-gray-700"
                  >
                    <span className="truncate">{s.skillName}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${s.skillName}`}
                      onClick={() => remove(index)}
                      className="inline-flex cursor-pointer rounded-full p-0.5 text-gray-500 transition hover:bg-gray-100"
                    >
                      <CloseRoundedIcon sx={{ fontSize: 14 }} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {pending.length > 0 && (
              <p className="text-xs text-gray-500">
                Skills with a dashed border are not saved yet.
              </p>
            )}
          </section>
        );
      }}
    </FieldArray>
  );
}
