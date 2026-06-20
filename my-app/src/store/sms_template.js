import { createSlice } from "@reduxjs/toolkit";

const smsSlice = createSlice({
    name: "sms",
    initialState: [],
    reducers: {
        allSMS: (state, action) => {
            return action.payload;
        },
        addSMS: (state, action) => {
            return [...state, action.payload];
        },
        deleteSMS: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.smstemplate_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateSMS: (state, action) => {
            const { smstemplate_id, smstemplate_subject, smstemplate_paragraph, date_modified } = action.payload;
               
            const index = state.findIndex(states => states.smstemplate_id === smstemplate_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index],
                    smstemplate_subject,
                    smstemplate_paragraph,
                    date_modified: date_modified ? date_modified.toISOString() : null // Convert Date to ISO string if defined
                };
            }
        }
        
    }
});
export const smsActions = smsSlice.actions;

export default smsSlice;