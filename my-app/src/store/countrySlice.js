import { createSlice } from "@reduxjs/toolkit";

const countryDataSlice = createSlice({
    name: "country",
    initialState: [],
    reducers: {
        allCountry: (state, action) => {
            return action.payload;
        },
        addCountry: (state, action) => {
            return [...state, action.payload];
        },
        deleteCountry: (state, action) => {
            const indexToDelete = state.findIndex(country => country.country_id === action.payload);
            if (indexToDelete !== -1) {
                state.splice(indexToDelete, 1);
            }
        },
        updateCountry: (state, action) => {
            if (action.payload.state_name) {
                const { state_id, country_name, state_name } = action.payload;
                const index = state.findIndex(states => states.state_id === state_id);
                if (index !== -1) {
                    state[index] = { ...state[index], ...{ country_name, state_name } };
                }
            }
            else {
                const { country_id, country_name, country_code } = action.payload;
                const index = state.findIndex(country => country.country_id === country_id);
                if (index !== -1) {
                    state[index] = { ...state[index], ...{ country_name, country_code: country_code } };
                }
            }
        },
        updateCity: (state, action) => {
                const { city_id, country_name, state_name, city_name } = action.payload;
                const index = state.findIndex(city => city.city_id === city_id);
                if (index !== -1) {
                    state[index] = { ...state[index], ...{ country_name, state_name, city_name } };
                }
        },
        deletestate: (state, action) => {
            return state.filter(states => states.state_id !== action.payload);
        },
        deletecity: (state, action) => {
            return state.filter(city => city.city_id !== action.payload);
        },
    }
});
export const countryActions = countryDataSlice.actions;

export default countryDataSlice;