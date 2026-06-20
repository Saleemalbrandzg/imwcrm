import {createSlice} from "@reduxjs/toolkit";

const addUserSlice = createSlice({
    name: "addUser",
    initialState: [],
    reducers: {
        addUserItems: (state, action) => {
            return action.payload;
        },
    }
});
export const addUserActions = addUserSlice.actions;

export default addUserSlice;