import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "users",
    initialState: [],
    reducers: {
        addInitialItems: (state, action) => {
            return action.payload;
        },
        updateUserRole: (state, action) => {
            const { userId, role } = action.payload;
            return state.map(user => {
                if (user._id === userId) {
                    return { ...user, user_role: role };
                } else {
                    return user;
                }
            });
        },
        deleteUser: (state, action) => {
            return state.filter(user => user._id !== action.payload);
        }
    }
});

export const userActions = userSlice.actions;

export default userSlice;
