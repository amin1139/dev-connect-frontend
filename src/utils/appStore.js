import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import exploreReducer from "./exploreSlice";

const appStore = configureStore({
  reducer: {
    user: userReducer,
    explore: exploreReducer,
  }
})

export default appStore