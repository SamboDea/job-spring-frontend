"use client";

import {
  AutocompleteFormField,
  TextFormField,
} from "@/src/components/common/AppFormField";
import RepeatableSection from "@/src/components/candidate/RepeatableSection";
import SocialMediaCard from "@/src/features/candidate/components/SocialMediaCard";
import useCandidate from "@/src/features/candidate/useCandidate";
import useSocialMedia from "@/src/features/candidate/socialMedia/useSocialMedia";
import {
  createEmpty,
  toItem,
  type SocialMediaItem,
} from "@/src/features/candidate/socialMedia/mappers";
import { PLATFORM_NAMES } from "@/src/features/candidate/components/platforms";

function SocialMediaFields({ prefix }: { prefix: string }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <AutocompleteFormField
          name={`${prefix}.platform`}
          label="Social Media Platform"
          options={PLATFORM_NAMES}
          multiple={false}
        />
        <TextFormField
          name={`${prefix}.socialMediaName`}
          label="Name"
          placeholder="e.g. John Doe"
        />
      </div>
      <TextFormField
        name={`${prefix}.socialMediaLink`}
        label="Social Media Link"
        placeholder="e.g. https://facebook.com/johndoe"
      />
    </>
  );
}

export default function SocialMediaSection({
  candidateId,
}: {
  candidateId?: number;
}) {
  const { current } = useCandidate();
  const { deleteSocialeMedia } = useSocialMedia();

  const saved = (current?.socialMedias ?? []).map(toItem);

  return (
    <RepeatableSection<SocialMediaItem, SocialMediaItem>
      title="Social Media"
      itemLabel="social media"
      name="socialMedias"
      emptyText="Add social media here"
      saved={saved}
      createEmpty={createEmpty}
      onDeleteSaved={async (s) => {
        if (s.socialMediaId == null || !candidateId) return;
        await deleteSocialeMedia(s.socialMediaId, candidateId);
      }}
      renderForm={({ prefix }) => <SocialMediaFields prefix={prefix} />}
      renderSaved={(s, { onEdit, onDelete }) => (
        <SocialMediaCard item={s} onEdit={onEdit} onDelete={onDelete} />
      )}
    />
  );
}
