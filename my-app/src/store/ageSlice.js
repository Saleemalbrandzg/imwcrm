import { createSlice } from "@reduxjs/toolkit";

const ageSlice = createSlice({
    name: "age",
    initialState: [],
    reducers: {
        allAge: (state, action) => {
            return action.payload;
        },
        addAge: (state, action) => {
            state.push(action.payload); // Mutating state is allowed in createSlice
        },
        deleteAge: (state, action) => {
            return state.filter(rel => rel.age_id !== action.payload); // Returning new state
        },
        updateAge: (state, action) => {
            const { age_id, year, month } = action.payload;
            const index = state.findIndex(rel => rel.age_id === age_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ year, month } };
            }
        }
    }
});
export const ageActions = ageSlice.actions;

export default ageSlice;