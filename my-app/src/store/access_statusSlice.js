import { createSlice } from "@reduxjs/toolkit";

const accessSlice = createSlice({
    name: "access_status",
    initialState: [],
    reducers: {
        allAccess: (state, action) => {
            return action.payload;
        },
        addAccess: (state, action) => {
            return [...state, action.payload];
        },
        deleteAccess: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.access_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAccess: (state, action) => {
            const { access_id, access_name } = action.payload;
            const index = state.findIndex(states => states.access_id === access_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ access_name }
                };
            }
        }
    }
});
export const accessActions = accessSlice.actions;

export default accessSlice;