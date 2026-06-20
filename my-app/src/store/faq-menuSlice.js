import { createSlice } from "@reduxjs/toolkit";

const faqSlice = createSlice({
    name: "faq",
    initialState: [],
    reducers: {
        allFAQ: (state, action) => {
            return action.payload;
        },
        addFAQ: (state, action) => {
            return [...state, action.payload];
        },
        deleteFAQ: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.faq_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateFAQ: (state, action) => {
            const { faq_id, faq_name } = action.payload;
            const index = state.findIndex(rel => rel.faq_id === faq_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ faq_name } };
            }
        }
    }
});
export const faqActions = faqSlice.actions;

export default faqSlice;