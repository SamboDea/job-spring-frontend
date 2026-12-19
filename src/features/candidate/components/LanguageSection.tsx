"use client";

import { AutocompleteFormField } from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import LanguageCard from "@/src/features/candidate/components/LanguageCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useLanguage from "@/src/features/candidate/languages/useLanguage";
import {
  createEmpty,
  LANGUAGE_LEVELS,
  toItem,
  type LanguageItem,
} from "@/src/features/candidate/languages/mappers";

function LanguageFields({ prefix }: { prefix: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
      <AutocompleteFormField
        name={`${prefix}.languageName`}
        label="Language Name"
        options={["Khmer", "English", "Chinese"]}
        multiple={false}
      />
      <AutocompleteFormField
        name={`${prefix}.languageLevel`}
        label="Proficiency Level"
        options={LANGUAGE_LEVELS.map((l) => l.languageLevelName)}
        multiple={false}
      />
    </div>
  );
}

export default function LanguageSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteLanguage } = useLanguage();

  const saved = (current?.languages ?? []).map(toItem);

  return (
    <RepeatableSection<LanguageItem, LanguageItem>
      title="Languages"
      itemLabel="language"
      name="languages"
      emptyText="Add language here"
      listClassName="grid grid-cols-2 gap-3"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (l) => {
        if (l.languageId == null || !candidateId) return;
        await deleteLanguage(candidateId, l.languageId);
      }}
      renderForm={({ prefix }) => <LanguageFields prefix={prefix} />}
      renderSaved={(l, { onEdit, onDelete }) => (
        <LanguageCard item={l} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
