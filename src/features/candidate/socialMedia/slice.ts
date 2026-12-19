import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SocialMediaRes } from "./type";

interface socialMediaState {
  list: SocialMediaRes[];
  loading: boolean;
}

const initialState: socialMediaState = {
  list: [],
  loading: false,
};

const socialMediaSlice = createSlice({
  name: "socialMedia",
  initialState,
  reducers: {
    setList: (state, action: PayloadAction<SocialMediaRes[]>) => {
      state.list = action.payload;
      state.loading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setList, setLoading } = socialMediaSlice.actions;

export default socialMediaSlice.reducer;
