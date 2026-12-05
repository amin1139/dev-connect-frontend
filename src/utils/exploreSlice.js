import { createSlice } from "@reduxjs/toolkit";

const exploreSlice = createSlice({
  name: "explore",
  initialState: null,
  reducers: {
    addFeed: (state, action) => action.payload,

    removeFeedUser: (state, action) =>
      state ? state.filter((u) => u._id !== action.payload) : state,

    clearFeed: () => null,

    addMoreFeed: (state, action) => {
      const ids = new Set((state ?? []).map((u) => u._id));
      return [
        ...(state ?? []),
        ...action.payload.filter((u) => !ids.has(u._id)),
      ];
    },
  },
});

export const { addFeed, removeFeedUser, clearFeed, addMoreFeed } = exploreSlice.actions;
export default exploreSlice.reducer;
