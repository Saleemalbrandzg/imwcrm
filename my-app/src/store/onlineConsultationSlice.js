import { createSlice } from "@reduxjs/toolkit";

const consultationSlice = createSlice({
    name: "online_consultation",
    initialState: [],
    reducers: {
        allConsultation: (state, action) => {
            return action.payload;
        },
        addConsultation: (state, action) => {
            return [...state, action.payload];
        },
        deleteConsultation: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.patient_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateConsultation: (state, action) => {
            const { doctor_name1,
                patient_hospital_id,
                consultation_hospital,
                consultation_date,
                consultation_status,
                consultation_paragraph,
                patient_id,
                patient_name,
                patient_status,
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
                assistant_comment,
                patient_passport_number,
                patient_passport_photo,
            } = action.payload;
            const index = state.findIndex(states => states.unique_id === unique_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{
                        doctor_name1,
                        patient_hospital_id,
                        consultation_hospital,
                        consultation_date: consultation_date ? new Date(consultation_date).toISOString() : null,
                        consultation_status,
                        consultation_paragraph,
                        patient_name,
                        patient_mobile,
                        patient_status,
                        patient_gender,
                        patient_age,
                        patient_month,
                        patient_dob,
                        patient_country,
                        contact_person_mobile,
                        contact_person_name,
                        patient_department,
                        assign_to,
                        assistant_comment,
                        patient_passport_number,
                        patient_passport_photo,
                    }
                };
            }
        }
    }
});

export const consultationActions = consultationSlice.actions;

export default consultationSlice;