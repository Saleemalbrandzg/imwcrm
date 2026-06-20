import { createSlice } from "@reduxjs/toolkit";

const doctypeDataSlice = createSlice({
    name: "doctype",
    initialState: [],
    reducers: {
        allDoctype: (state, action) => {
            return action.payload;
        },
        addDoctype: (state, action) => {
            return [...state, action.payload];
        },
        deleteDoctype: (state, action) => {
            const indexToDelete = state.findIndex(depart => depart.doctype_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateDoctype: (state, action) => {
            const { doctype_id, doctype_filetype, doctype_filesize } = action.payload;
            const index = state.findIndex(ele => ele.doctype_id === doctype_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ doctype_filetype, doctype_filesize } };
            }
        }
    }
});
export const doctypeActions = doctypeDataSlice.actions;

export default doctypeDataSlice;