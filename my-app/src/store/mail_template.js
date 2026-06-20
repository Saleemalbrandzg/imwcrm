import { createSlice } from "@reduxjs/toolkit";

const mailTemplateSlice = createSlice({
    name: "email",
    initialState: [],
    reducers: {
        allMailTemplate: (state, action) => {
            return action.payload;
        },
        addMailTemplate: (state, action) => {
            return [...state, action.payload];
        },
        deleteMailTemplate: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.mailtemplate_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateMailTemplate: (state, action) => {
            const { mailtemplate_id, mailtemplate_subject, mailtemplate_paragraph, date_modified } = action.payload;
               
            const index = state.findIndex(states => states.mailtemplate_id === mailtemplate_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index],
                    mailtemplate_subject,
                    mailtemplate_paragraph,
                    date_modified: date_modified ? date_modified.toISOString() : null // Convert Date to ISO string if defined
                };
            }
        }
        
    }
});
export const mailTemplateActions = mailTemplateSlice.actions;

export default mailTemplateSlice;