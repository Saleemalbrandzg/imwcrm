import { createSlice } from "@reduxjs/toolkit";

const accountSlice = createSlice({
    name: "account_status",
    initialState: [],
    reducers: {
        allAccount: (state, action) => {
            return action.payload;
        },
        addAccount: (state, action) => {
            return [...state, action.payload];
        },
        deleteAccount: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.account_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAccount: (state, action) => {
            const { account_id, account_name } = action.payload;
            const index = state.findIndex(states => states.account_id === account_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ account_name }
                };
            }
        }
    }
});
export const accountActions = accountSlice.actions;

export default accountSlice;