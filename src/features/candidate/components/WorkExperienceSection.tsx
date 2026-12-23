"use client";

import {
  AutocompleteFormField,
  CheckBox,
  DateField,
  RichTextField,
  TextFormField,
} from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import WorkExperienceCard from "@/src/features/candidate/components/WorkExperienceCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useWorkExperience from "@/src/features/candidate/work-experience/useWorkExperience";
import {
  createEmpty,
  JOB_LEVELS,
  toItem,
  type WorkExperienceItem,
} from "@/src/features/candidate/work-experience/mappers";
import { getIn, useFormikContext } from "formik";
import { useEffect, useState } from "react";
import conutry from "@/src/data/countries.json";
import city from "@/src/data/cambodia-provinces.json";

function ExperienceFields({ prefix }: { prefix: string }) {
  const { values, setFieldValue } = useFormikContext<Record<string, unknown>>();
  const [showResp, setShowResp] = useState(
    !!getIn(values, `${prefix}.jobResponsibility`),
  );

  const isCurrent = !!getIn(values, `${prefix}.isCurrent`);
  const endDate = getIn(values, `${prefix}.endDate`);

  const countryOptions = conutry.map((c) => c.name);
  const cityOptions = city.map((c) => c.name);

  // Clear end date when "currently working" is checked
  useEffect(() => {
    if (isCurrent && endDate) {
      setFieldValue(`${prefix}.endDate`, "");
    }
  }, [isCurrent, endDate, prefix, setFieldValue]);



  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <TextFormField
          name={`${prefix}.jobTitle`}
          label="Job Title"
          placeholder="e.g. Frontend Developer"
        />
        <AutocompleteFormField
          name={`${prefix}.jobLevel`}
          label="Job Level"
          options={JOB_LEVELS.map((l) => l.name)}
          multiple={false}
        />
      </div>
      <TextFormField
        name={`${prefix}.companyName`}
        label="Company"
        placeholder="e.g. Google"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <AutocompleteFormField
          name={`${prefix}.country`}
          label="Country"
          options={countryOptions}
          multiple={false}
        />
        <AutocompleteFormField
          name={`${prefix}.city`}
          label="City"
          options={cityOptions}
          multiple={false}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <DateField name={`${prefix}.startDate`} label="Start Date" />
        <DateField
          name={`${prefix}.endDate`}
          label="End Date"
          disabled={isCurrent}
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CheckBox name={`${prefix}.isCurrent`} label="I'm currently working" />
        <button
          type="button"
          onClick={() => setShowResp((p) => !p)}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-md bg-[#696CFF] px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#5f61e6] active:scale-95 sm:w-auto"
        >
          {showResp
            ? "Hide job responsibility"
            : "Describe your job responsibility"}
        </button>
      </div>
      {showResp && (
        <RichTextField
          name={`${prefix}.jobResponsibility`}
          placeholder="Job Responsibility"
        />
      )}
    </>
  );
}

export default function WorkExperienceSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteWorkExperience } = useWorkExperience();

  const saved = (current?.workExperiences ?? []).map(toItem);

  return (
    <RepeatableSection<WorkExperienceItem, WorkExperienceItem>
      title="Work Experience"
      itemLabel="experience"
      name="workExperiences"
      emptyText="Add work experience here"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (e) => {
        if (e.workExperienceId == null || !candidateId) return;
        await deleteWorkExperience(e.workExperienceId, candidateId);
      }}
      renderForm={({ prefix }) => <ExperienceFields prefix={prefix} />}
      renderSaved={(e, { onEdit, onDelete }) => (
        <WorkExperienceCard item={e} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
