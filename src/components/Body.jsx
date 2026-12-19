import { useEffect, Suspense } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Navbar from "./Navbar";
import { addUser } from "../utils/userSlice";
import BottomNav from "./BottomNav";
import { BASE_URL } from "../utils/constants";

function Body() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useSelector((store) => store.user);

  useEffect(() => {
    if (user) return;

    const getUser = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/profile`, {
          withCredentials: true,
        });
        dispatch(addUser(res.data));
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
        }
      }
    };

    getUser();
  }, [user, dispatch, navigate]);

  return (
    <div className="flex h-dvh flex-col">
      <Navbar />
      <main
        key={pathname}
        className="page-enter min-h-0 flex-1 overflow-y-auto pb-28 sm:pb-0"
      >
        <Suspense
          fallback={
            <div className="flex justify-center p-10">
              <span className="loading loading-spinner loading-lg text-primary" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}

export default Body;