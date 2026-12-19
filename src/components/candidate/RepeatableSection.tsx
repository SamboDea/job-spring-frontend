"use client";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { FieldArray, getIn, useFormikContext } from "formik";
import type { ReactNode } from "react";
import FormItemCard from "./FormItemCard";

type WithId = { id: string };

type Props<TSaved extends WithId, TNew extends WithId> = {
  title: string;
  itemLabel: string;
  name: string;
  saved: TSaved[];
  createEmpty: () => TNew;
  toForm?: (saved: TSaved) => TNew;
  onDeleteSaved?: (item: TSaved) => Promise<void> | void;
  renderSaved: (
    item: TSaved,
    helpers: { onEdit: () => void; onDelete?: () => Promise<void> | void },
  ) => ReactNode;
  renderForm: (ctx: { prefix: string; index: number; item: TNew }) => ReactNode;
  emptyText?: string;
  listClassName?: string;
};

export default function RepeatableSection<
  TSaved extends WithId,
  TNew extends WithId,
>({
  title,
  itemLabel,
  name,
  saved,
  createEmpty,
  toForm = (s) => ({ ...s }) as unknown as TNew,
  onDeleteSaved,
  renderSaved,
  renderForm,
  emptyText = "Nothing added yet",
  listClassName = "flex flex-col gap-2 sm:gap-2",
}: Props<TSaved, TNew>) {
  const { values } = useFormikContext<Record<string, unknown>>();
  const formItems: TNew[] = getIn(values, name) ?? [];

  const savedIds = new Set(saved.map((s) => s.id));
  const isEditingItem = (i: TNew) => savedIds.has(i.id);
  const editingIds = new Set(formItems.filter(isEditingItem).map((i) => i.id));

  const visibleSaved = saved.filter((s) => !editingIds.has(s.id));
  const isEmpty = visibleSaved.length === 0 && formItems.length === 0;

  return (
    <FieldArray name={name}>
      {({ unshift, remove }) => (
        <section className="flex flex-col gap-2 sm:gap-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-base font-semibold text-[#696CFF]">{title}</p>
            <button
              type="button"
              aria-label={`Add ${itemLabel}`}
              onClick={() => unshift(createEmpty())}
              className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#696CFF] text-white shadow-sm transition hover:bg-[#5f61e6] active:scale-95"
            >
              <AddRoundedIcon fontSize="small" />
            </button>
          </div>

          {isEmpty && (
            <div className="rounded-[6px] border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
              {emptyText}
            </div>
          )}

          {formItems.map((item, index) => (
            <FormItemCard
              key={item.id}
              label={itemLabel}
              isEditing={isEditingItem(item)}
              number={
                formItems.slice(index).filter((i) => !isEditingItem(i)).length
              }
              onRemove={() => remove(index)}
            >
              {renderForm({ prefix: `${name}.${index}`, index, item })}
            </FormItemCard>
          ))}

          {visibleSaved.length > 0 && (
            <div className={listClassName}>
              {visibleSaved.map((item) => (
                <div key={item.id} className="min-w-0">
                  {renderSaved(item, {
                    onEdit: () => unshift(toForm(item)),
                    onDelete: onDeleteSaved
                      ? () => onDeleteSaved(item)
                      : undefined,
                  })}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </FieldArray>
  );
}
