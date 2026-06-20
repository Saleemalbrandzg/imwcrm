import { createSlice } from "@reduxjs/toolkit";

const pickSlice = createSlice({
    name: "pick_drop_points",
    initialState: [],
    reducers: {
        allPick: (state, action) => {
            return action.payload;
        },
        addPick: (state, action) => {
            return [...state, action.payload];
        },
        deletePick: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.pickdrop_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatePick: (state, action) => {
            const { pickdrop_id, points, gps_location, address } = action.payload;
            const index = state.findIndex(states => states.pickdrop_id === pickdrop_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ points, gps_location, address }
                };
            }
        }
    }
});
export const pickActions = pickSlice.actions;

export default pickSlice;