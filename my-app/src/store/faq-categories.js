import { createSlice } from "@reduxjs/toolkit";

const categoriesSlice = createSlice({
    name: "category",
    initialState: [],
    reducers: {
        allCategory: (state, action) => {
            return action.payload;
        },
        addCategory: (state, action) => {
            return [...state, action.payload];
        },
        deleteCategory: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.category_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateCategory: (state, action) => {
            const { category_id, faq_name, categories } = action.payload;
            const index = state.findIndex(states => states.category_id === category_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ faq_name, categories }
                };
            }
        }
    }
});
export const categoriesActions = categoriesSlice.actions;

export default categoriesSlice;