import { createSlice } from "@reduxjs/toolkit";

const departSlice = createSlice({
    name: "department",
    initialState: [],
    reducers: {
        allDepartment: (state, action) => {
            return action.payload;
        },
        addDepartment: (state, action) => {
            return [...state, action.payload];
        },
        deleteDepartment: (state, action) => {
            const indexToDelete = state.findIndex(depart => depart.department_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateDepartment: (state, action) => {
            const { department_id, department_name } = action.payload;
            const index = state.findIndex(department => department.department_id === department_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ department_name } };
            }
        }
    }
});
export const departActions = departSlice.actions;

export default departSlice;