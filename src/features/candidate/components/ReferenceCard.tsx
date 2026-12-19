"use client";

import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CardShell from "@/src/components/candidate/CardShell";
import type { ReferenceItem } from "@/src/features/candidate/reference/mappers";

type ReferenceCardProps = {
  item: ReferenceItem;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
};

export default function ReferenceCard({
  item,
  onEdit,
  onDelete,
}: ReferenceCardProps) {
  const roleAndCompany = [item.position, item.companyName]
    .filter(Boolean)
    .join(" at ");

  return (
    <CardShell label={item.fullName} onEdit={onEdit} onDelete={onDelete}>
      <div className="flex items-start gap-3">

        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-gray-800 break-words">
            {item.fullName}
          </p>

          {roleAndCompany && (
            <p className="mt-0.5 text-sm text-gray-600 break-words">
              {roleAndCompany}
            </p>
          )}

          {(item.phoneNumber || item.email) && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
              {item.phoneNumber && (
                <span className="inline-flex items-center gap-1">
                  <PhoneOutlinedIcon sx={{ fontSize: 14 }} />
                  <span>{item.phoneNumber}</span>
                </span>
              )}
              {item.email && (
                <span className="inline-flex items-center gap-1 break-all">
                  <EmailOutlinedIcon sx={{ fontSize: 14 }} />
                  <span>{item.email}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </CardShell>
  );
}
