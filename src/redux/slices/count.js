import { createSlice } from "@reduxjs/toolkit";

const countSlice = createSlice({
  name: "count slice",
  initialState: 10,
  reducers: {
    incrementCount: (state, action) => {
      console.log(action);
      return state + action.payload;
    },
    decrementCount: (state, action) => {
      return state - 1;
    },
  },
});

export const { decrementCount, incrementCount } = countSlice.actions;
export default countSlice.reducer;
