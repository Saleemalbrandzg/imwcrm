import { createSlice } from "@reduxjs/toolkit";

const jobSlice = createSlice({
    name: "job_title",
    initialState: [],
    reducers: {
        allJob: (state, action) => {
            return action.payload;
        },
        addJob: (state, action) => {
            return [...state, action.payload];
        },
        deleteJob: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.job_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateJob: (state, action) => {
            const { job_id, job_name } = action.payload;
            const index = state.findIndex(states => states.job_id === job_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ job_name }
                };
            }
        }
    }
});
export const jobActions = jobSlice.actions;

export default jobSlice;