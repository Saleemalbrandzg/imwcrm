import { createSlice } from "@reduxjs/toolkit";

const importSlice = createSlice({
    name: "items",
    initialState: [],
    reducers: {
        addInitialItems: (state, action) => {
            return action.payload;
        },
        updateFile: (state, action) => {
            const { ids, userData } = action.payload;
            return state.map(item => {
                if (item._id === ids) {
                    return { ...item, userData: userData };
                } else {
                    return item;
                }
            });
        },
        deleteFile: (state, action) => {
            const { file_id, unique_id } = action.payload;

            return state.reduce((acc, item) => {
                if (item.file_id === file_id) {
                    // Remove the userData entry where unique_id matches
                    const updatedUserData = item.userData.filter(user => user.unique_id !== unique_id);

                    // If userData is not empty, add the updated item to the new state
                    if (updatedUserData.length > 0) {
                        acc.push({ ...item, userData: updatedUserData });
                    }
                } else {
                    // If item.file_id does not match, add the item to the new state
                    acc.push(item);
                }
                return acc;
            }, []);
        },
        addNewFile: (state, action) => {
            return action.payload;
        }
    }
});
export const itemsActions = importSlice.actions;

export default importSlice;