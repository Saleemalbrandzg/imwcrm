import { createSlice } from "@reduxjs/toolkit";

const addressBankSlice = createSlice({
    name: "invoice_address_bank",
    initialState: [],
    reducers: {
        allAddressBank: (state, action) => {
            return action.payload;
        },
        addAddressBank: (state, action) => {
            return [...state, action.payload];
        },
        deleteAddressBank: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.invoice_address_bank_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAddressBank: (state, action) => {
            const { invoice_address_bank_id,
                tax_reg_adrress, invoice_reg_adrress, corporate_adrress, bank_detail, service_invoice, SAC_HSN_Code, complaint_detail, CGST, SGST, IGST, service_state, state_code, GST_No } = action.payload;
            const index = state.findIndex(rel => rel.invoice_address_bank_id === invoice_address_bank_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ tax_reg_adrress, invoice_reg_adrress, corporate_adrress, bank_detail, service_invoice, SAC_HSN_Code, complaint_detail, CGST, SGST, IGST, service_state, state_code, GST_No } };
            }
        }
    }
});
export const addressBankActions = addressBankSlice.actions;

export default addressBankSlice;