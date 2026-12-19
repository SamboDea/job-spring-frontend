"use client";

import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useState, type ReactNode } from "react";

type CardShellProps = {
  label: string;
  onEdit?: () => void;
  onDelete?: () => Promise<void> | void;
  className?: string;
  children: ReactNode;
};

export default function CardShell({
  label,
  onEdit,
  onDelete,
  className = "",
  children,
}: CardShellProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!onDelete) return;
    try {
      setDeleting(true);
      await onDelete();
    } catch (err) {
      console.error(err);
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div
      className={`relative bg-white px-4 transition ${
        deleting ? "pointer-events-none opacity-50" : ""
      } ${className}`}
    >
      {(onEdit || onDelete) && (
        <div className="mb-2 flex items-center justify-end gap-2 sm:absolute sm:right-4 sm:top-4 sm:mb-0">
          {confirming ? (
            <div className="flex items-center gap-1 text-sm">
              <span className="text-gray-600">Delete?</span>
              <button
                type="button"
                aria-label="Confirm delete"
                onClick={handleDelete}
                className="cursor-pointer rounded p-0.5 text-red-500 transition hover:bg-red-50 active:scale-95"
              >
                <CheckRoundedIcon fontSize="small" />
              </button>
              <button
                type="button"
                aria-label="Cancel delete"
                onClick={() => setConfirming(false)}
                className="cursor-pointer rounded p-0.5 text-gray-500 transition hover:bg-gray-100 active:scale-95"
              >
                <CloseRoundedIcon fontSize="small" />
              </button>
            </div>
          ) : (
            <>
              {onEdit && (
                <button
                  type="button"
                  aria-label={`Edit ${label}`}
                  onClick={onEdit}
                  className="cursor-pointer text-[#696CFF] transition hover:text-[#5f61e6] active:scale-95"
                >
                  <EditOutlinedIcon fontSize="small" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  aria-label={`Delete ${label}`}
                  onClick={() => setConfirming(true)}
                  className="cursor-pointer text-red-500 transition hover:text-red-600 active:scale-95"
                >
                  <DeleteOutlineRoundedIcon fontSize="small" />
                </button>
              )}
            </>
          )}
        </div>
      )}

      <div className="sm:pr-20">{children}</div>
    </div>
  );
}
