import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { removeDraftItem, clearSection, updateDraftItem } from "./slice";
import type { ArraySectionKey } from "./type";

export default function useImportActions<T>(
  section: ArraySectionKey,
  create: (item: T) => Promise<unknown>,
  isDuplicate: (item: T) => boolean = () => false,
  onDone?: () => Promise<unknown> | void,
  isInvalid: (item: T) => boolean = () => false,
) {
  const dispatch = useAppDispatch();
  const items = (useAppSelector((state) => state.cvImport.draft?.[section]) ??
    []) as T[];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dismiss = (index: number) =>
    dispatch(removeDraftItem({ section, index }));

  const dismissAll = () => {
    setError(null);
    dispatch(clearSection(section));
  };

  const updateItem = (index: number, patch: Partial<T>) =>
    dispatch(
      updateDraftItem({
        section,
        index,
        patch: patch as Record<string, unknown>,
      }),
    );

  const acceptOne = async (index: number) => {
    const item = items[index];
    if (!item) return;
    setBusy(true);
    setError(null);
    try {
      if (!isDuplicate(item)) await create(item);
      dismiss(index);
      await onDone?.();
    } catch (e: any) {
      setError(e?.message ?? "Could not add this item");
    } finally {
      setBusy(false);
    }
  };

  const acceptAll = async () => {
    const snapshot = [...items];
    setBusy(true);
    setError(null);
    try {
      // invalid drafts stay in the list, so they stay at the front of the array
      let skipped = 0;
      for (const item of snapshot) {
        if (!isDuplicate(item) && isInvalid(item)) {
          skipped++;
          continue;
        }
        if (!isDuplicate(item)) await create(item);
        dispatch(removeDraftItem({ section, index: skipped }));
      }
      await onDone?.();
      if (skipped > 0) {
        setError(
          `${skipped} item${skipped > 1 ? "s were" : " was"} skipped because some fields are missing.`,
        );
      }
    } catch (e: any) {
      setError(e?.message ?? "Could not add all items");
    } finally {
      setBusy(false);
    }
  };

  return {
    items,
    busy,
    error,
    acceptOne,
    acceptAll,
    dismiss,
    dismissAll,
    updateItem,
  };
}
