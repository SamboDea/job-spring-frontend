import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  ExtractCvState,
  ExtractedCv,
} from "@/src/features/candidate/extract-cv/type";

const initialState: ExtractCvState = {
  data: null,
  loading: false,
  progress: 0,
  error: null,
};

const extractCvSlice = createSlice({
  name: "extractCv",
  initialState,
  reducers: {
    extractStart(state) {
      state.loading = true;
      state.progress = 0;
      state.error = null;
      state.data = null;
    },
    setProgress(state, action: PayloadAction<number>) {
      state.progress = action.payload;
    },
    extractSuccess(state, action: PayloadAction<ExtractedCv>) {
      state.loading = false;
      state.data = action.payload;
    },
    extractFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    resetExtract() {
      return initialState;
    },
  },
});

export const {
  extractStart,
  setProgress,
  extractSuccess,
  extractFailure,
  resetExtract,
} = extractCvSlice.actions;

export default extractCvSlice.reducer;
