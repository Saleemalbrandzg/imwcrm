import { createSlice } from "@reduxjs/toolkit";

const releaseSlice = createSlice({
    name: "release",
    initialState: [],
    reducers: {
        allRelease: (state, action) => {
            return action.payload;
        },
        addRelease: (state, action) => {
            return [...state, action.payload];
        },
        deleteRelease: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.release_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateRelease: (state, action) => {
            const { release_id, dateOfRelease, version } = action.payload;
            const index = state.findIndex(rel => rel.release_id === release_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ dateOfRelease, version } };
            }
        }
    }
});
export const releaseActions = releaseSlice.actions;

export default releaseSlice;