import { createSlice } from "@reduxjs/toolkit";

const reltonSlice = createSlice({
    name: "relation",
    initialState: [],
    reducers: {
        allRelation: (state, action) => {
            return action.payload;
        },
        addRelation: (state, action) => {
            return [...state, action.payload];
        },
        deleteRelation: (state, action) => {
            const indexToDelete = state.findIndex(rel => rel.relation_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateRelation: (state, action) => {
            const { relation_id, relation_name } = action.payload;
            const index = state.findIndex(rel => rel.relation_id === relation_id);
            if (index !== -1) {
                state[index] = { ...state[index], ...{ relation_name } };
            }
        }
    }
});
export const reltnActions = reltonSlice.actions;

export default reltonSlice;