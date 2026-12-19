"use client";

import type { ReactNode } from "react";
import CardShell from "./CardShell";
import { Divider } from "@mui/material";

export default function SavedItemCard({
  title,
  subtitle,
  badge,
  meta = [],
  onEdit,
  onDelete,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string | null;
  meta?: (string | null | undefined | false)[];
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
  children?: ReactNode;
}) {
  const metaItems = meta.filter(Boolean) as string[];

  return (
    <CardShell label={title} onEdit={onEdit} onDelete={onDelete}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[18px] font-semibold text-gray-800">
            {title}
          </p>
          {subtitle && <p className="text-[16px] text-gray-600">{subtitle}</p>}
        </div>

        {badge && (
          <span className="rounded-full bg-[#696CFF]/10 px-2.5 py-0.5 text-xs font-medium text-[#696CFF]">
            {badge}
          </span>
        )}
      </div>

      {metaItems.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-gray-500">
          {metaItems.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      )}

      {children && <div className="mt-3">{children}</div>}
      <div className="mt-2">
        <Divider />
      </div>
    </CardShell>
  );
}
