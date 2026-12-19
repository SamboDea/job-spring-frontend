"use client";

import {
  DateField,
  RichTextField,
  TextFormField,
} from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import AchievementCard from "@/src/features/candidate/components/AchievementCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useAchievement from "@/src/features/candidate/achievement/useAchievement";
import {
  createEmpty,
  toItem,
  type AchievementItem,
} from "@/src/features/candidate/achievement/mappers";

function AchievementFields({ prefix }: { prefix: string }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <TextFormField
          name={`${prefix}.title`}
          label="Title"
          placeholder="e.g. Best Thesis Project"
        />
        <DateField name={`${prefix}.achievementDate`} label="Achievement Date" />
      </div>

      <RichTextField
        name={`${prefix}.description`}
        placeholder="Describe your achievement"
        minHeight={90}
      />
    </>
  );
}

export default function AchievementSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteAchievement } = useAchievement();

  const saved = (current?.achievements ?? []).map(toItem);

  return (
    <RepeatableSection<AchievementItem, AchievementItem>
      title="Achievement"
      itemLabel="achievement"
      name="achievements"
      emptyText="Add achievement here"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (a) => {
        if (a.achievementId == null || !candidateId) return;
        await deleteAchievement(a.achievementId, candidateId);
      }}
      renderForm={({ prefix }) => <AchievementFields prefix={prefix} />}
      renderSaved={(a, { onEdit, onDelete }) => (
        <AchievementCard item={a} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
