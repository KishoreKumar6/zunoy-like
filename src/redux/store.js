import { configureStore } from "@reduxjs/toolkit";
import countSlice from "./slices/count";

export const store = configureStore({
  reducer: {
    count: countSlice,
  },
});
