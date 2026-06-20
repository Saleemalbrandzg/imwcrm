import { createSlice } from "@reduxjs/toolkit";

const pickDropSlice = createSlice({
    name: "pickdrop",
    initialState: [],
    reducers: {
        allPickDrop: (state, action) => {
            return action.payload;
        },
        addPickDrop: (state, action) => {
            return [...state, action.payload];
        },
        deletePickDrop: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatePickDrop: (state, action) => {
            const {
                patient_hospital_id,
                pickdrop_hospital,
                pickdrop_date,
                pickdrop_from,
                pickdrop_to,
                pickdrop_noOfPatient,
                pickdrop_paragraph,
                pickdrop_wheelchair,
                driver_name,
                driver_mobile,
                unique_id,
                patient_name,
                patient_mobile,
                patient_gender,
                patient_age,
                patient_month,
                patient_dob,
                patient_country,
                contact_person_mobile,
                contact_person_name,
                patient_department,
                assign_to,
                attendant,
                pickdrop_from_address,
                pickdrop_to_address,
            } = action.payload;
            const index = state.findIndex(states => states.unique_id === unique_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{
                        patient_hospital_id,
                        pickdrop_hospital,
                        pickdrop_date,
                        pickdrop_from,
                        pickdrop_to,
                        pickdrop_noOfPatient,
                        pickdrop_paragraph,
                        pickdrop_wheelchair,
                        driver_name,
                        driver_mobile,
                        patient_name,
                        patient_mobile,
                        patient_gender,
                        patient_age,
                        patient_month,
                        patient_dob,
                        patient_country,
                        contact_person_mobile,
                        contact_person_name,
                        patient_department,
                        assign_to,
                        attendant,
                        pickdrop_from_address,
                        pickdrop_to_address,
                    }
                };
            }
        }
    }
});
export const pickDropActions = pickDropSlice.actions;

export default pickDropSlice;