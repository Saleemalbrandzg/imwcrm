import { createSlice } from "@reduxjs/toolkit";

const genderSlice = createSlice({
    name: "gender",
    initialState: [],
    reducers: {
        allGender: (state, action) => {
            return action.payload;
        },
        addGender: (state, action) => {
            return [...state, action.payload];
        },
        deleteGender: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.gender_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateGender: (state, action) => {
            const { gender_id, gender_name } = action.payload;
            const index = state.findIndex(rel => rel.gender_id === gender_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ gender_name } };
            }
        }
    }
});
export const genderActions = genderSlice.actions;

export default genderSlice;