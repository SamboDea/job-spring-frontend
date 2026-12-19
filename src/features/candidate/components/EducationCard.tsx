"use client";

import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import CardShell from "@/src/components/candidate/CardShell";
import type { EducationItem } from "@/src/features/candidate/education/mappers";
import { dateRange } from "@/src/lib/utils";
import { Divider } from "@mui/material";

type EducationCardProps = {
  item: EducationItem;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
};

export default function EducationCard({
  item,
  onEdit,
  onDelete,
}: EducationCardProps) {
  const degreeAndMajor = [item.educationLevel, item.majorName]
    .filter(Boolean)
    .join(" in ");
  const range = dateRange(item.startDate, item.endDate, item.isCurrent);
  const location = [item.city, item.country].filter(Boolean).join(", ");

  return (
    <CardShell label={item.institution} onEdit={onEdit} onDelete={onDelete}>
      <div className="flex items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-gray-800 break-words">
              {item.institution}
            </p>
            {item.isCurrent && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Current
              </span>
            )}
          </div>

          {degreeAndMajor && (
            <p className="mt-0.5 text-sm text-gray-600 break-words">
              {degreeAndMajor}
            </p>
          )}

          {(range || location) && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
              {range && <span>{range}</span>}
              {location && <span>{location}</span>}
            </div>
          )}
        </div>
      </div>
    </CardShell>
  );
}
