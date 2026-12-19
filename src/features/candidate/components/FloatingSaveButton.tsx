"use client";

import { useFormikContext } from "formik";

export default function FloatingSaveButton() {
  const { isSubmitting, dirty } = useFormikContext();

  return (
    <div className="pointer-events-none sticky bottom-6 z-50 flex flex-col items-end gap-2 lg:col-span-12">
      <button
        type="submit"
        disabled={isSubmitting || !dirty}
        className="pointer-events-auto rounded-[10px] bg-[#696CFF] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save changes"}
      </button>
    </div>
  );
}
