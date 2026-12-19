"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { Autocomplete, TextField } from "@mui/material";
import { FieldArray, getIn, useFormikContext } from "formik";
import { useState } from "react";
import useCandidate from "@/src/features/candidate/useCandidate";
import useSkill from "@/src/features/candidate/skills/useSkill";
import {
  createEmpty,
  toItem,
  type SkillItem,
} from "@/src/features/candidate/skills/mappers";

const SKILL_OPTIONS = [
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

export default function SkillSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteCandidateSkill } = useSkill();
  const { values } = useFormikContext<Record<string, unknown>>();
  const [inputValue, setInputValue] = useState("");

  const saved = (current?.skills ?? []).map(toItem);
  const pending: SkillItem[] = getIn(values, "skills") ?? [];

  return (
    <FieldArray name="skills">
      {({ push, remove }) => {
        const handleAdd = () => {
          const trimmed = inputValue.trim();
          if (!trimmed) return;
          push(createEmpty(trimmed));
          setInputValue("");
        };

        return (
          <section className="flex flex-col gap-4 sm:gap-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-base font-semibold text-[#696CFF]">Skill</p>
            </div>

            <div className="flex items-center gap-2">
              <Autocomplete
                freeSolo
                fullWidth
                size="small"
                options={SKILL_OPTIONS}
                inputValue={inputValue}
                onInputChange={(_, newValue) => setInputValue(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Add Skill"
                    placeholder="e.g. TypeScript"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAdd();
                      }
                    }}
                  />
                )}
              />
              <button
                type="button"
                aria-label="Add skill"
                onClick={handleAdd}
                disabled={!inputValue.trim()}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#696CFF] px-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#5f61e6] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
              >
                <AddRoundedIcon sx={{ fontSize: 18 }} />
                Add skill
              </button>
            </div>

            {(saved.length > 0 || pending.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {saved.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#696CFF]/10 px-3 py-1 text-sm font-medium text-[#696CFF]"
                  >
                    {s.skillName}
                    {s.skillId != null && candidateId && (
                      <button
                        type="button"
                        aria-label={`Delete ${s.skillName}`}
                        onClick={() =>
                          deleteCandidateSkill(candidateId, s.skillId!)
                        }
                        className="cursor-pointer rounded-full p-0.5 text-[#696CFF] transition hover:bg-[#696CFF]/20"
                      >
                        <CloseRoundedIcon sx={{ fontSize: 14 }} />
                      </button>
                    )}
                  </span>
                ))}

                {pending.map((s, index) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#696CFF]/50 bg-white px-3 py-1 text-sm font-medium text-gray-700"
                  >
                    {s.skillName}
                    <button
                      type="button"
                      aria-label={`Remove ${s.skillName}`}
                      onClick={() => remove(index)}
                      className="cursor-pointer rounded-full p-0.5 text-gray-500 transition hover:bg-gray-100"
                    >
                      <CloseRoundedIcon sx={{ fontSize: 14 }} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>
        );
      }}
    </FieldArray>
  );
}
