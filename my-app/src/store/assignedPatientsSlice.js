import { createSlice } from "@reduxjs/toolkit";

const assignedSlice = createSlice({
    name: "assigned",
    initialState: [],
    reducers: {
        allAssigned: (state, action) => {
            return action.payload;
        },
        addAssigned: (state, action) => {
            return [...state, action.payload];
        },
        deleteAssigned: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAssigned: (state, action) => {
            const { age_id, year_from, year_to, month_from, month_to } = action.payload;
            const index = state.findIndex(rel => rel.age_id === age_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ year_from, year_to, month_from, month_to } };
            }
        }
    }
});
export const assignedActions = assignedSlice.actions;

export default assignedSlice;