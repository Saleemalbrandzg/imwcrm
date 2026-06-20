import { createSlice } from "@reduxjs/toolkit";

const comapnySlice = createSlice({
    name: "company",
    initialState: [],
    reducers: {
        allCompany: (state, action) => {
            return action.payload;
        },
        addCompany: (state, action) => {
            return [...state, action.payload];
        },
        deleteCompany: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.company_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateCompany: (state, action) => {
            const { company_id, company_name, company_address, company_email, company_mobile, company_website, company_contact, company_whatsapp } = action.payload;
            const index = state.findIndex(states => states.company_id === company_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ company_name, company_address, company_email, company_mobile, company_website, company_contact, company_whatsapp }
                };
            }
        }
    }
});
export const companyActions = comapnySlice.actions;

export default comapnySlice;