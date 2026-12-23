"use client";

import CardShell from "@/src/components/candidate/CardShell";
import type { LanguageItem } from "@/src/features/candidate/languages/mappers";

type LanguageCardProps = {
  item: LanguageItem;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
};

export default function LanguageCard({
  item,
  onEdit,
  onDelete,
}: LanguageCardProps) {
  return (
    <CardShell
      label={item.languageName ?? ""}
      onEdit={onEdit}
      onDelete={onDelete}
      className="h-full"
    >
      <div className="flex">
        <div className="flex flex-col gap-2">
          <p className="min-w-0 break-words text-base font-semibold text-gray-800">
            {item.languageName ?? ""}
          </p>
          {item.languageLevel && (
            <span className="inline-flex w-fit items-center rounded-full bg-[#696CFF]/10 px-2.5 py-0.5 text-xs font-medium text-[#696CFF]">
              {item.languageLevel}
            </span>
          )}
        </div>
      </div>
    </CardShell>
  );
}
