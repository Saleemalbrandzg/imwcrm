import { createSlice } from "@reduxjs/toolkit";

const paymentModeSlice = createSlice({
    name: "payment_mode",
    initialState: [],
    reducers: {
        allPaymentMode: (state, action) => {
            return action.payload;
        },
        addPaymentMode: (state, action) => {
            return [...state, action.payload];
        },
        deletePaymentMode: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.paymentmode_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatePaymentMode: (state, action) => {
            const { paymentmode_id, paymentmode_name } = action.payload;
            const index = state.findIndex(rel => rel.paymentmode_id === paymentmode_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ paymentmode_name } };
            }
        }
    }
});
export const paymentModeActions = paymentModeSlice.actions;

export default paymentModeSlice;