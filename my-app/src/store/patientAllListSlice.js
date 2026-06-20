import { createSlice } from "@reduxjs/toolkit";

const patientAllListSlice = createSlice({
    name: "patient_alllist",
    initialState: [],
    reducers: {
        allPatientAllList: (state, action) => {
            return action.payload;
        },
        addPatientAllList: (state, action) => {
            return [...state, action.payload];
        },
        deletePatientAllList: (state, action) => {
            action.payload.selectedRows.forEach(selectedRow => {
                const indexToDelete = state.findIndex(patient => patient.unique_id === selectedRow.unique_id);
                if (indexToDelete !== -1) {
                    state.splice(indexToDelete, 1);
                }
            });
        },
        
        updatePatientAllList: (state, action) => {
            const { unique_id, faq_name, categories } = action.payload;
            const index = state.findIndex(states => states.category_id === category_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ faq_name, categories }
                };
            }
        }
    }
});
export const patientAllListActions = patientAllListSlice.actions;

export default patientAllListSlice;