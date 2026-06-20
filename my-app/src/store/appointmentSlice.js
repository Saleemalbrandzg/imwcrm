import { createSlice } from "@reduxjs/toolkit";

const appointmentSlice = createSlice({
    name: "appointment",
    initialState: [],
    reducers: {
        allAppointment: (state, action) => {
            return action.payload;
        },
        addAppointment: (state, action) => {
            return [...state, action.payload];
        },
        deleteAppointment: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.unique_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateAppointment: (state, action) => {
            const { 
                patient_hospital_id,
                doctor_name,
                hospital_name,
                doctor_date,
                appointment_paragraph,
                unique_id,
                patient_name,
                patient_mobile,
                patient_gender,
                patient_age,
                patient_status,
                patient_month,
                patient_dob,
                patient_country,
                contact_person_mobile,
                contact_person_name,
                patient_department,
                patient_passport_number,
                patient_passport_photo,
                assistant_comment
            } = action.payload;
            const index = state.findIndex(states => states.unique_id === unique_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{
                        patient_hospital_id,
                        doctor_name,
                        hospital_name,
                        doctor_date, // Format date if provided
                        appointment_paragraph,

                        patient_name,
                        patient_mobile,
                        patient_gender,
                        patient_age,
                        patient_status,
                        patient_month,
                        patient_dob,
                        patient_country,
                        contact_person_mobile,
                        contact_person_name,
                        patient_department,
                        patient_passport_number,
                        patient_passport_photo,
                        assistant_comment
                    }
                };
            }
        }
    }
});

export const appointmentActions = appointmentSlice.actions;

export default appointmentSlice;