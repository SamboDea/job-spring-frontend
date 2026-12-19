import CardShell from "@/src/components/candidate/CardShell";
import { getPlatform } from "@/src/features/candidate/components/platforms";
import type { SocialMediaItem } from "@/src/features/candidate/socialMedia/mappers";

export default function SocialMediaCard({
  item,
  onEdit,
  onDelete,
}: {
  item: SocialMediaItem;
  onEdit: () => void;
  onDelete?: () => Promise<void> | void;
}) {
  const platform = getPlatform(
    item.platform,
    item.socialMediaName,
    item.socialMediaLink,
  );
  const isSafeLink = /^https?:\/\//i.test(item.socialMediaLink ?? "");

  return (
    <CardShell
      label={platform.name}
      onEdit={onEdit}
      onDelete={onDelete}
      className="h-full"
    >
      <div className="flex items-center gap-3">
        <div
          className="flex size-10 shrink-0 items-center justify-center text-2xl"
          style={{
            color: platform.color,
          }}
        >
          {platform.icon}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-gray-800">
            {item.socialMediaName || platform.name}
          </p>
          {isSafeLink ? (
            <a
              href={item.socialMediaLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-sm text-[#696CFF] hover:underline"
            >
              {item.socialMediaLink}
            </a>
          ) : (
            <p className="truncate text-sm text-gray-500">
              {item.socialMediaLink}
            </p>
          )}
        </div>
      </div>
    </CardShell>
  );
}
