import { createSlice } from "@reduxjs/toolkit";

const exploreSlice = createSlice({
  name: "explore",
  initialState: null, 
  reducers: {
    addFeed: (state, action) => action.payload,
    removeFeedUser: (state, action) =>
      state ? state.filter((u) => u._id !== action.payload) : state,
    clearFeed: () => null,
  },
});

export const { addFeed, removeFeedUser, clearFeed } = exploreSlice.actions;
export default exploreSlice.reducer;