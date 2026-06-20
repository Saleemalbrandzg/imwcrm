import {createSlice} from "@reduxjs/toolkit";

const loginDataSlice = createSlice({
    name: "loginData",
    initialState: [],
    reducers: {
        addLoginItems: (state, action) => {
            return action.payload;
        },
    }
});
export const loginActions = loginDataSlice.actions;

export default loginDataSlice;