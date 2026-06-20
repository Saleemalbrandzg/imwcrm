import { createSlice } from "@reduxjs/toolkit";

const attendantSlice = createSlice({
    name: "invoice_attendant",
    initialState: [],
    reducers: {
        allAttendant: (state, action) => {
            return action.payload;
        },
        addAttendant: (state, action) => {
            return [...state, action.payload];
        },
        deleteAttendant: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        // updateAddressBank: (state, action) => {
        //     const { invoice_address_bank_id, 
        //         reg_adrress, reg_customer_adrress, corporate_adrress, bank_detail, service_invoice, SAC_HSN_Code, currency, CGST, SGST, IGST, service_state } = action.payload;
        //     const index = state.findIndex(rel => rel.invoice_address_bank_id === invoice_address_bank_id);
        //     if (index !== -1) {
        //         state[index] = { ...state[index], ...{ reg_adrress, reg_customer_adrress, corporate_adrress, bank_detail, service_invoice, SAC_HSN_Code, currency, CGST, SGST, IGST, service_state } };
        //     }
        // }
    }
});
export const attendantActions = attendantSlice.actions;

export default attendantSlice;