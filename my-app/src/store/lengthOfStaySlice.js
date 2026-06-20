import { createSlice } from "@reduxjs/toolkit";

const lengthOfStaySlice = createSlice({
    name: "lengthOfStay",
    initialState: [],
    reducers: {
        allLengthOfStay: (state, action) => {
            return action.payload;
        },
        addLengthOfStay: (state, action) => {
            return [...state, action.payload];
        },
        deleteLengthOfStay: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateLengthOfStay: (state, action) => {
            const { id, lengthOfStay } = action.payload;
            const index = state.findIndex(rel => rel.id === id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ lengthOfStay } };
            }
        }
    }
});
export const lengthOfStayActions = lengthOfStaySlice.actions;

export default lengthOfStaySlice;