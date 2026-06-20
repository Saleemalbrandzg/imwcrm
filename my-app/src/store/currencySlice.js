import { createSlice } from "@reduxjs/toolkit";

const currencySlice = createSlice({
    name: "currency",
    initialState: [],
    reducers: {
        allCurrency: (state, action) => {
            return action.payload;
        },
        addCurrency: (state, action) => {
            return [...state, action.payload];
        },
        deleteCurrency: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.currency_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateCurrency: (state, action) => {
            const { currency_id, currency_name } = action.payload;
            const index = state.findIndex(rel => rel.currency_id === currency_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ currency_name } };
            }
        }
    }
});
export const currencyActions = currencySlice.actions;

export default currencySlice;