import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import type { ReactNode } from "react";

export default function FormItemCard({
  label,
  number,
  isEditing = false,
  onRemove,
  children,
}: {
  label: string;
  number: number;
  isEditing?: boolean;
  onRemove: () => void; // delete (new) or cancel (edit)
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-md border border-dashed border-[#696CFF]/40 p-4 sm:gap-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {isEditing ? `Editing ${label}` : `New ${label} #${number}`}
        </p>
        <button
          type="button"
          aria-label={
            isEditing
              ? `Cancel editing ${label}`
              : `Delete new ${label} ${number}`
          }
          onClick={onRemove}
          className={`cursor-pointer transition active:scale-95 ${
            isEditing ? "text-gray-500" : "text-red-500"
          }`}
        >
          {isEditing ? (
            <CloseRoundedIcon fontSize="small" />
          ) : (
            <DeleteOutlineRoundedIcon fontSize="small" />
          )}
        </button>
      </div>
      {children}
    </div>
  );
}