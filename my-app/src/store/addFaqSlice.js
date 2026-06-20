import { createSlice } from "@reduxjs/toolkit";

const addFaqSlice = createSlice({
    name: "add_faq",
    initialState: [],
    reducers: {
        allAddFaq: (state, action) => {
            return action.payload;
        },
        addAddFaq: (state, action) => {
            return [...state, action.payload];
        },
        deleteAddFaq: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.addfaq_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAddFaq: (state, action) => {
            const { addfaq_id, addfaq_question, addfaq_categories, addfaq_sub_catefgories, addfaq_answer, date_created, date_modified } = action.payload;
            const index = state.findIndex(states => states.addfaq_id === addfaq_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ addfaq_question, addfaq_categories, addfaq_sub_catefgories, addfaq_answer, date_created, date_modified }
                };
            }
        }
    }
});
export const addFaqActions = addFaqSlice.actions;

export default addFaqSlice;