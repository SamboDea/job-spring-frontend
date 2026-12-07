import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { ArraySectionKey, CvDraft, CvImportState } from "./type";

const initialState: CvImportState = { draft: null };

const cvImportSlice = createSlice({
  name: "cvImport",
  initialState,
  reducers: {
    setDraft: (s, a: PayloadAction<CvDraft>) => {
      s.draft = a.payload;
    },
    removeDraftItem: (
      s,
      a: PayloadAction<{ section: ArraySectionKey; index: number }>,
    ) => {
      (s.draft?.[a.payload.section] as unknown[] | undefined)?.splice(
        a.payload.index,
        1,
      );
    },
    clearSection: (s, a: PayloadAction<ArraySectionKey>) => {
      if (s.draft) (s.draft[a.payload] as unknown[]) = [];
    },
    clearPersonal: (s) => {
      if (s.draft) s.draft.personalInformation = null;
    },
    clearDraft: (s) => {
      s.draft = null;
    },
  },
});

export const {
  setDraft,
  removeDraftItem,
  clearSection,
  clearPersonal,
  clearDraft,
} = cvImportSlice.actions;

export default cvImportSlice.reducer;
