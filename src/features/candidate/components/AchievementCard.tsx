"use client";

import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import CardShell from "@/src/components/candidate/CardShell";
import ToggleHtml from "@/src/components/candidate/ToggleHtml";
import type { AchievementItem } from "@/src/features/candidate/achievement/mappers";
import { dateRange } from "@/src/lib/utils";

type AchievementCardProps = {
  item: AchievementItem;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
};

export default function AchievementCard({
  item,
  onEdit,
  onDelete,
}: AchievementCardProps) {
  const range = dateRange(item.achievementDate);
  return (
    <CardShell label={item.title} onEdit={onEdit} onDelete={onDelete}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-gray-800 break-words">
            {item.title}
          </p>

          {range && <p className="mt-1 text-xs text-gray-500">{range}</p>}

          {item.description && (
            <div className="mt-3">
              <ToggleHtml
                html={item.description}
                showLabel="View description"
                hideLabel="Hide description"
              />
            </div>
          )}
        </div>
      </div>
    </CardShell>
  );
}
