import { createSlice } from "@reduxjs/toolkit";

const doctorSlice = createSlice({
    name: "doctor_profile",
    initialState: [],
    reducers: {
        allDoctor: (state, action) => {
            return action.payload;
        },
        addDoctor: (state, action) => {
            return [...state, action.payload];
        },
        deleteDoctor: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.doctor_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateDoctor: (state, action) => {
            const { doctor_id,
                doctor_name,
                doctor_hospital,
                doctor_pic,
                doctor_speciality,
                doctor_about,
                doctor_mobile,
                doctor_email,
                doctor_experience,
                doctor_qualification,
                department } = action.payload;
            const index = state.findIndex(rel => rel.doctor_id === doctor_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{
                        doctor_name,
                        doctor_hospital,
                        doctor_pic,
                        doctor_speciality,
                        doctor_about,
                        department,
                        doctor_mobile,
                        doctor_email,
                        doctor_experience,
                        doctor_qualification,
                    }
                };
            }
        }
    }
});
export const doctorActions = doctorSlice.actions;

export default doctorSlice;