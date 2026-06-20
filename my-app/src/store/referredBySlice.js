import { createSlice } from "@reduxjs/toolkit";

const referredBySlice = createSlice({
    name: "referredBy",
    initialState: [],
    reducers: {
        allReferredBy: (state, action) => {
            return action.payload;
        },
        addReferredBy: (state, action) => {
            return [...state, action.payload];
        },
        deleteReferredBy: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.referred_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateReferredBy: (state, action) => {
            const { referred_id, referred_name, referred_contact } = action.payload;
            const index = state.findIndex(rel => rel.referred_id === referred_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ referred_name, referred_contact } };
            }
        }
    }
});
export const referredByActions = referredBySlice.actions;

export default referredBySlice;