import { createSlice } from "@reduxjs/toolkit";

const reCaptchaSlice = createSlice({
    name: "reCaptcha",
    initialState: [],
    reducers: {
        allreCaptcha: (state, action) => {
            return action.payload;
        },
        addreCaptcha: (state, action) => {
            return [...state, action.payload];
        },
        deletereCaptcha: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.reCaptcha_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatereCaptcha: (state, action) => {
            const { reCaptcha_id, site_key, secret_key } = action.payload;
            const index = state.findIndex(rel => rel.reCaptcha_id === reCaptcha_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ site_key, secret_key } };
            }
        }
    }
});
export const reCaptchaActions = reCaptchaSlice.actions;

export default reCaptchaSlice;