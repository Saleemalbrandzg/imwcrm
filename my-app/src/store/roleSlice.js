import { createSlice } from "@reduxjs/toolkit";

const rolesSlice = createSlice({
    name: "role",
    initialState: [],
    reducers: {
        allRole: (state, action) => {
            return action.payload;
        },
        addRole: (state, action) => {
            return [...state, action.payload];
        },
        deleteRole: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.role_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateRole: (state, action) => {
            const { role_id, role_name } = action.payload;
            const index = state.findIndex(rel => rel.role_id === role_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ role_name } };
            }
        }
    }
});
export const roleActions = rolesSlice.actions;

export default rolesSlice;