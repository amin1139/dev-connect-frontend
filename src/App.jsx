import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Provider } from "react-redux";
import appStore from "./utils/appStore";
import Body from "./components/Body";
import Explore from "./components/Explore";

const Login = lazy(() => import("./components/Login"));
const Singup = lazy(() => import("./components/Singup"));
const EditProfile = lazy(() =>
  import("./components/EditProfile").then((m) => ({ default: m.EditProfile })),
);
const Friends = lazy(() => import("./components/Friends"));
const Profile = lazy(() => import("./components/Profile"));
const Chat = lazy(() => import("./components/Chat"));
const ChatList = lazy(() => import("./components/ChatList"));

const Loader = () => (
  <div className="flex justify-center p-10">
    <span className="loading loading-spinner loading-lg text-primary" />
  </div>
);

export default function App() {
  return (
    <Provider store={appStore}>
      <BrowserRouter>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Body />}>
              <Route index element={<Navigate to="/explore" replace />} />
              <Route path="explore" element={<Explore />} />
              <Route path="profile/edit" element={<EditProfile />} />
              <Route path="friends" element={<Friends />} />
              <Route path="profile" element={<Profile />} />
              <Route path="chat" element={<ChatList />} />
              <Route path="chat/:targetUser" element={<Chat />} />
            </Route>

            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Singup />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </Provider>
  );
}