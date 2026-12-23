"use client";

import {
  AutocompleteFormField,
  CheckBox,
  DateField,
  TextFormField,
} from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import EducationCard from "@/src/features/candidate/components/EducationCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useEducation from "@/src/features/candidate/education/useEducation";
import {
  createEmpty,
  EDUCATION_LEVELS,
  toItem,
  type EducationItem,
} from "@/src/features/candidate/education/mappers";
import { getIn, useFormikContext } from "formik";
import { useEffect } from "react";
import conutry from "@/src/data/countries.json";
import city from "@/src/data/cambodia-provinces.json";
import majors from "@/src/data/majors.json";

function EducationFields({ prefix }: { prefix: string }) {
  const { values, setFieldValue } = useFormikContext<Record<string, unknown>>();

  const isCurrent = !!getIn(values, `${prefix}.isCurrent`);
  const endDate = getIn(values, `${prefix}.endDate`);

  const countryOptions = conutry.map((c) => c.name);
  const cityOptions = city.map((c) => c.name);
  const majorOptions = majors.map((m) => m.name);

  // Clear end date when "currently studying" is checked
  useEffect(() => {
    if (isCurrent && endDate) {
      setFieldValue(`${prefix}.endDate`, "");
    }
  }, [isCurrent, endDate, prefix, setFieldValue]);

  return (
    <>
      <TextFormField
        name={`${prefix}.institution`}
        label="Institution"
        placeholder="e.g. Royal University of Phnom Penh"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <AutocompleteFormField
          name={`${prefix}.educationLevel`}
          label="Degree"
          options={EDUCATION_LEVELS.map((l) => l.name)}
          multiple={false}
        />
        <AutocompleteFormField
          name={`${prefix}.majorName`}
          label="Major"
          options={majorOptions}
          multiple={false}
        />
      </div>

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

      <CheckBox name={`${prefix}.isCurrent`} label="I'm currently studying" />
    </>
  );
}

export default function EducationSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteEducation } = useEducation();

  const saved = (current?.educations ?? []).map(toItem);

  return (
    <RepeatableSection<EducationItem, EducationItem>
      title="Education"
      itemLabel="education"
      name="educations"
      emptyText="Add education here"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (e) => {
        if (e.educationId == null || !candidateId) return;
        await deleteEducation(e.educationId, candidateId);
      }}
      renderForm={({ prefix }) => <EducationFields prefix={prefix} />}
      renderSaved={(e, { onEdit, onDelete }) => (
        <EducationCard item={e} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
