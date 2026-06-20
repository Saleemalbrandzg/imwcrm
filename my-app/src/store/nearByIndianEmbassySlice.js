import { createSlice } from "@reduxjs/toolkit";

const embassySlice = createSlice({
    name: "NearByIndianEmbassy",
    initialState: [],
    reducers: {
        allEmbassy: (state, action) => {
            return action.payload;
        },
        addEmbassy: (state, action) => {
            return [...state, action.payload];
        },
        deleteEmbassy: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateEmbassy: (state, action) => {
            const { id, country, embassy } = action.payload;
            const index = state.findIndex(rel => rel.id === id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ country, embassy } };
            }
        }
    }
});
export const embassyActions = embassySlice.actions;

export default embassySlice;