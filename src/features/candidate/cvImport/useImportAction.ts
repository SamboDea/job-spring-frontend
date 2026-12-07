import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { removeDraftItem, clearSection } from "./slice";
import type { ArraySectionKey } from "./type";

/**
 * Shared Add / Add all / Dismiss logic for every section.
 *  create      -> the section's existing create function (throw an Error to show a message)
 *  isDuplicate -> true if the item already exists in the saved list
 *  onDone      -> optional, runs after Add / Add all (use it to reload the list)
 */
export default function useImportActions<T>(
  section: ArraySectionKey,
  create: (item: T) => Promise<unknown>,
  isDuplicate: (item: T) => boolean = () => false,
  onDone?: () => Promise<unknown> | void,
) {
  const dispatch = useAppDispatch();
  const items = (useAppSelector((state) => state.cvImport.draft?.[section]) ??
    []) as T[];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dismiss = (index: number) =>
    dispatch(removeDraftItem({ section, index }));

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

  // Sequential so list state does not race. Stops at the first error;
  // items already handled are removed from the draft, the rest stay.
  const acceptAll = async () => {
    const snapshot = [...items];
    setBusy(true);
    setError(null);
    try {
      for (const item of snapshot) {
        if (!isDuplicate(item)) await create(item);
        dispatch(removeDraftItem({ section, index: 0 }));
      }
      dispatch(clearSection(section));
      await onDone?.();
    } catch (e: any) {
      setError(e?.message ?? "Could not add all items");
    } finally {
      setBusy(false);
    }
  };

  return { items, busy, error, acceptOne, acceptAll, dismiss };
}
