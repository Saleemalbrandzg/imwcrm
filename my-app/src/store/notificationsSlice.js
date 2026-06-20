import { createSlice } from "@reduxjs/toolkit";

const notificationSlice = createSlice({
    name: "notifications",
    initialState: [],
    reducers: {
        allNotification: (state, action) => {
            return action.payload;
        },
        addNotification: (state, action) => {
            return [...state, action.payload];
        },
        deleteNotification: (state, action) => {
            const indexToDelete = state.findIndex(ele => ele.notification_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateNotification: (state, action) => {
            const { notification_id, ...updatedFields } = action.payload;
            const index = state.findIndex(n => n.notification_id === notification_id);
            if (index !== -1) {
                state[index] = {
                    ...state[index],
                    ...updatedFields
                };
            }
        }
    }
});
export const notificationActions = notificationSlice.actions;

export default notificationSlice;