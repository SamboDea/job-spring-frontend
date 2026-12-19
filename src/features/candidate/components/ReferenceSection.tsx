"use client";

import { TextFormField } from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import ReferenceCard from "@/src/features/candidate/components/ReferenceCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useReference from "@/src/features/candidate/reference/useReference";
import {
  createEmpty,
  toItem,
  type ReferenceItem,
} from "@/src/features/candidate/reference/mappers";

function ReferenceFields({ prefix }: { prefix: string }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <TextFormField
          name={`${prefix}.fullName`}
          label="Full Name"
          placeholder="e.g. John Doe"
        />
        <TextFormField
          name={`${prefix}.position`}
          label="Position"
          placeholder="e.g. Manager"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <TextFormField
          name={`${prefix}.phoneNumber`}
          label="Phone"
          placeholder="e.g. +855 12 345 678"
        />
        <TextFormField
          name={`${prefix}.email`}
          label="Email"
          placeholder="e.g. example@gmail.com"
        />
      </div>

      <TextFormField
        name={`${prefix}.companyName`}
        label="Company Name"
        placeholder="e.g. Microsoft"
      />
    </>
  );
}

export default function ReferenceSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteReference } = useReference();

  const saved = (current?.references ?? []).map(toItem);

  return (
    <RepeatableSection<ReferenceItem, ReferenceItem>
      title="Reference"
      itemLabel="reference"
      name="references"
      emptyText="Add reference here"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (r) => {
        if (r.referenceId == null || !candidateId) return;
        await deleteReference(r.referenceId, candidateId);
      }}
      renderForm={({ prefix }) => <ReferenceFields prefix={prefix} />}
      renderSaved={(r, { onEdit, onDelete }) => (
        <ReferenceCard item={r} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
