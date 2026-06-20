import { createSlice } from "@reduxjs/toolkit";

const statusSlice = createSlice({
    name: "status",
    initialState: [],
    reducers: {
        allStatus: (state, action) => {
            return action.payload;
        },
        addStatus: (state, action) => {
            return [...state, action.payload];
        },
        deleteStatus: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.status_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateStatus: (state, action) => {
            const { status_id, status_name, hex_code } = action.payload;
            const index = state.findIndex(rel => rel.status_id === status_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ status_name, hex_code } };
            }
        }
    }
});
export const statusActions = statusSlice.actions;

export default statusSlice;