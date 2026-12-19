"use client";

import { useState } from "react";

export default function ToggleHtml({
  html,
  showLabel = "View details",
  hideLabel = "Hide details",
}: {
  html?: string | null;
  showLabel?: string;
  hideLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!html) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="cursor-pointer text-sm font-medium text-[#696CFF] hover:underline"
      >
        {open ? hideLabel : showLabel}
      </button>
      {open && (
        <div
          className="prose prose-sm mt-2 max-w-none text-gray-700"
          // sanitize with DOMPurify if this can come from untrusted input
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </>
  );
}