import { createSlice } from "@reduxjs/toolkit";

const invoiceYearRangeSlice = createSlice({
    name: "invoice_year_range",
    initialState: [],
    reducers: {
        allInvoiceYearRange: (state, action) => {
            return action.payload;
        },
        addInvoiceYearRange: (state, action) => {
            return [...state, action.payload];
        },
        deleteInvoiceYearRange: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.invoice_year_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateInvoiceYearRange: (state, action) => {
            const { invoice_year_id, invoice_year_range, invoice_end_year_range } = action.payload;
            const index = state.findIndex(rel => rel.invoice_year_id === invoice_year_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ invoice_year_range, invoice_end_year_range } };
            }
        }
    }
});
export const invoiceYearRangeActions = invoiceYearRangeSlice.actions;

export default invoiceYearRangeSlice;