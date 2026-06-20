import { createSlice } from "@reduxjs/toolkit";

const particularFileDataSlice = createSlice({
    name: "particularFile",
    initialState: [],
    reducers: {
        addparticularFileDataSliceItems: (state, action) => {
            return action.payload;
        },
        deleteUser: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload.unique_id);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateparticularFileDataSliceItems: (state, action) => {
            const { unique_id, updatedObj } = action.payload;
            const {
                patient_name,
                patient_department,
                patient_gender,
                patient_age,
                contact_person_name,
                contact_person_mobile,
                patient_country,
                patient_mobile,
                patient_email,
                assign_to
            } = updatedObj;

            // Find the index of the item with the matching unique_id
            const index = state.findIndex(item => item.unique_id === unique_id);

            if (index !== -1) {
                // Update the item at the found index
                state[index] = {
                    ...state[index], ...{
                        patient_name,
                        patient_department,
                        patient_gender,
                        patient_age,
                        contact_person_name,
                        contact_person_mobile,
                        patient_country,
                        patient_mobile,
                        patient_email,
                        assign_to
                    }
                };
            }
        }
    }
});
export const particularFileDataSliceActions = particularFileDataSlice.actions;

export default particularFileDataSlice;