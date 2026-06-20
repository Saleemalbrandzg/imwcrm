import { createSlice } from "@reduxjs/toolkit";

const invoiceStatusSlice = createSlice({
    name: "invoice_status",
    initialState: [],
    reducers: {
        allInvoiceStatus: (state, action) => {
            return action.payload;
        },
        addInvoiceStatus: (state, action) => {
            return [...state, action.payload];
        },
        deleteInvoiceStatus: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.invoice_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateInvoiceStatus: (state, action) => {
            const { invoice_id, invoice_status } = action.payload;
            const index = state.findIndex(rel => rel.invoice_id === invoice_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ invoice_status } };
            }
        }
    }
});
export const invoiceStatusActions = invoiceStatusSlice.actions;

export default invoiceStatusSlice;