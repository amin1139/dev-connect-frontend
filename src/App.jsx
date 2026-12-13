import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Body from "./components/Body";
import Login from "./components/Login";
import Singup from "./components/Singup";
import { Provider } from "react-redux";
import appStore from "./utils/appStore";
import Explore from "./components/Explore"
import { EditProfile } from "./components/EditProfile";
import Friends from "./components/Friends";
import Profile from "./components/Profile";
import Chat from "./components/Chat";
import ChatList from "./components/ChatList";

export default function App() {
  return (
    <Provider store={appStore}>
      <BrowserRouter>
        <Routes>

          <Route path="/" element={<Body />}>

            <Route index element={<Navigate to="/explore" replace />} />
            <Route path="explore" element={<Explore/>}></Route>
            <Route path="profile/edit" element={<EditProfile/>}></Route>
            <Route path="friends" element={<Friends/>}></Route>
            <Route path="profile" element={<Profile/>}></Route>
            <Route path="chat" element={<ChatList/>}></Route>
            <Route path="chat/:targetUser" element={<Chat/>}></Route>
          </Route>

          <Route path="/login" element={<Login />}></Route>
          <Route path="/signup" element={<Singup />}></Route>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}
