import { createSlice } from "@reduxjs/toolkit";

const patientListSlice = createSlice({
    name: "patient_list",
    initialState: [],
    reducers: {
        allPatientList: (state, action) => {
            return action.payload;
        },
        addPatientList: (state, action) => {
            // Map through selectedRows to update assign_to
            const updatedRows = action.payload.selectedRows.map(row => {
                return { ...row, assign_to: action.payload.selectedAssignTo };
            });
        
            // Push the updated rows into the state
            return [...state, ...updatedRows];
        },
        
        deletePatientList: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatePatientList: (state, action) => {
            const { selectedAssignTo, selectedRows } = action.payload;
            // Iterate over state to update assign_to of matching patient_id
            state.forEach(patient => {
                if (selectedRows.some(row => row.unique_id === patient.unique_id)) {
                    patient.assign_to = selectedAssignTo;
                }
            });
        }
    }
});
export const patientListActions = patientListSlice.actions;

export default patientListSlice;