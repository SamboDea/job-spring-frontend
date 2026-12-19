import { PayloadAction, createSlice } from "@reduxjs/toolkit";
import type { WorkExperience } from "./work-experience/types";
import type { Education } from "./education/types";
import type { ReferenceResponse } from "./reference/types";
import type { AchievementRes } from "./achievement/types";
import type { LanguageResponse } from "./languages/types";
import type { SkillRes } from "./skills/types";
import type { SocialMediaRes } from "./socialMedia/type";

export interface Candidate {
    candidateId: number;
    userId: string;
    gender: string | null;
    contactNumber: string | null;
    dateOfBirth: string | null;
    industry: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    description: string | null;
    isDeleted: boolean;
    createdAt: string;
    workExperiences: WorkExperience[];
    // empty in this response, so their shape isn't known yet
    educations: Education[];
    languages: LanguageResponse[];
    achievements: AchievementRes[];
    references: ReferenceResponse[];
    skills: SkillRes[];
    socialMedias?: SocialMediaRes[];
}

interface CandidateState {
    list: Candidate[];
    current: Candidate | null;
    loading: boolean;
}

const initialState: CandidateState = {
    list: [],
    current: null,
    loading: false,
};

const candidateSlice = createSlice({
    name: "candidate",
    initialState,
    reducers: {
        setList: (state, action: PayloadAction<Candidate[]>) => {
            state.list = action.payload;
            state.loading = false;
        },
        setCurrent: (state, action: PayloadAction<Candidate | null>) => {
            state.current = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
    },
});

export const { setList, setCurrent, setLoading } = candidateSlice.actions;
export default candidateSlice.reducer;