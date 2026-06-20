import { createSlice } from "@reduxjs/toolkit";

const savePDFDriveSlice = createSlice({
    name: "savePDFDrive",
    initialState: [],
    reducers: {
        allPDFDrive: (state, action) => {
            return action.payload;
        },
        addPDFDrive: (state, action) => {
            return [...state, action.payload];
        },
        deletePDFDrive: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.pdfdrive_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updatePDFDrive: (state, action) => {
            const { pdfdrive_id, key_file, folder_id } = action.payload;
            const index = state.findIndex(rel => rel.pdfdrive_id === pdfdrive_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ key_file, folder_id } };
            }
        }
    }
});
export const savePDFDriveActions = savePDFDriveSlice.actions;

export default savePDFDriveSlice;