"use client";

import WorkOutlineRoundedIcon from "@mui/icons-material/WorkOutlineRounded";
import CardShell from "@/src/components/candidate/CardShell";
import ToggleHtml from "@/src/components/candidate/ToggleHtml";
import type { WorkExperienceItem } from "@/src/features/candidate/work-experience/mappers";
import { dateRange } from "@/src/lib/utils";
import { Divider } from "@mui/material";

type WorkExperienceCardProps = {
  item: WorkExperienceItem;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
};

export default function WorkExperienceCard({
  item,
  onEdit,
  onDelete,
}: WorkExperienceCardProps) {
  const location = [item.city, item.country].filter(Boolean).join(", ");
  const range = dateRange(item.startDate, item.endDate, item.isCurrent);

  return (
    <CardShell label={item.jobTitle} onEdit={onEdit} onDelete={onDelete}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-gray-800 break-words">
              {item.jobTitle}
            </p>
            {item.isCurrent && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Current
              </span>
            )}
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <span>{item.companyName}</span>
            {item.jobLevel && (
              <span className="rounded-full bg-[#696CFF]/10 px-2 py-0.5 text-xs font-medium text-[#696CFF]">
                {item.jobLevel}
              </span>
            )}
          </div>

          {(range || location) && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
              {range && <span>{range}</span>}
              {location && <span>{location}</span>}
            </div>
          )}

          {item.jobResponsibility && (
            <div className="mt-3">
              <ToggleHtml
                html={item.jobResponsibility}
                showLabel="View responsibilities"
                hideLabel="Hide responsibilities"
              />
            </div>
          )}
        </div>
      </div>
      {/* <Divider className="mt-6"/> */}
    </CardShell>
  );
}
