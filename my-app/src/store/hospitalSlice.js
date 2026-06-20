import { createSlice } from "@reduxjs/toolkit";

const hospitalSlice = createSlice({
    name: "hospital",
    initialState: [],
    reducers: {
        allHospital: (state, action) => {
            return action.payload;
        },
        addHospital: (state, action) => {
            return [...state, action.payload];
        },
        deleteHospital: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.hospital_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateHospital: (state, action) => {
            const { hospital_id, hospital_name, hospital_address, hospital_email, hospital_mobile, hospital_website, hospital_logo, hospital_contact } = action.payload;
            const index = state.findIndex(states => states.hospital_id === hospital_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index], ...{ hospital_name, hospital_address, hospital_email, hospital_mobile, hospital_website, hospital_logo, hospital_contact }
                };
            }
        }
    }
});
export const hospitalActions = hospitalSlice.actions;

export default hospitalSlice;