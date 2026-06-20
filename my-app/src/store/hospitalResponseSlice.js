import { createSlice } from "@reduxjs/toolkit";

const respSlice = createSlice({
    name: "hospital_response",
    initialState: [],
    reducers: {
        allResponse: (state, action) => {
            return action.payload;
        },
        addResponse: (state, action) => {
            return [...state, action.payload];
        },
        deleteResponse: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateResponse: (state, action) => {
            const { age_id, year_from, year_to, month_from, month_to, assign_to } = action.payload;
            const index = state.findIndex(rel => rel.age_id === age_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ year_from, year_to, month_from, month_to, assign_to } };
            }
        }
    }
});
export const respActions = respSlice.actions;

export default respSlice;