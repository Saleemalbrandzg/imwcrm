import { createSlice } from "@reduxjs/toolkit";

const invitationSlice = createSlice({
    name: "invitation",
    initialState: [],
    reducers: {
        allInvitation: (state, action) => {
            return action.payload;
        },
        addInvitation: (state, action) => {
            return [...state, action.payload];
        },
        deleteInvitation: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateInvitation: (state, action) => {
            const { invetition_attendant,
                patient_hospital_id,
                invetition_hospital,
                invetition_date,
                doctor_name,
                invetition_paragraph,
                unique_id,
                patient_name,
                patient_mobile,
                patient_gender,
                patient_age,
                patient_month,
                patient_dob,
                assign_to,
                patient_country,
                contact_person_mobile,
                contact_person_name,
                patient_department,
                patient_passport_number,
                patient_passport_photo,
                invitationFor
            } = action.payload;
            const index = state.findIndex(states => states.unique_id === unique_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{
                        invetition_attendant,
                        patient_hospital_id,
                        invetition_hospital,
                        invetition_date, // Serialize the date
                        invetition_paragraph,
                        doctor_name,
                        patient_name,
                        patient_mobile,
                        patient_gender,
                        patient_age,
                        patient_month,
                        patient_dob,
                        assign_to,
                        patient_country,
                        contact_person_mobile,
                        contact_person_name,
                        patient_department,
                        patient_passport_number,
                        patient_passport_photo,
                        invitationFor
                    }
                };
            }
        }
    }
});
export const invitationActions = invitationSlice.actions;

export default invitationSlice;