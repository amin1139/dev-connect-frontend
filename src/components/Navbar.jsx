import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { Compass, Search, LogOut } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Logo } from "./AuthLayout";
import NavbarMenu from "./NavbarMenu";
import ConfirmModal from "./ConfirmModal";
import { removeUser } from "../utils/userSlice";
import { NAV_LINKS } from "../utils/navLinks";
import { BASE_URL } from "../utils/constants";
import { clearFeed } from "../utils/exploreSlice";

const FALLBACK_AVATAR =
  "https://res.cloudinary.com/u6vvenqq/image/upload/f_auto,q_auto/Gemini_Generated_Image_iv18iiiv18iiiv18";

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const hasPhoto = Boolean(user?.photoURL);

  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const openLogoutModal = () => {
    document.activeElement?.blur(); // closes the daisyUI dropdown
    setShowLogout(true);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await axios.post(
        `${BASE_URL}/logout`,
        {},
        { withCredentials: true },
      );
      dispatch(removeUser());
      dispatch(clearFeed());
      setShowLogout(false);
      navigate("/login");
    } catch (err) {
      console.error(err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <div className="navbar bg-base-200 shadow-sm">
        <div className="flex-1">
          <Logo />
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:flex items-center gap-2">
            {NAV_LINKS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `btn btn-ghost gap-2 transition-colors duration-300 ${isActive ? "text-primary bg-base-300" : ""}`
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            ))}
          </div>

          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-circle avatar"
            >
              <div className="w-10 rounded-full overflow-hidden">
                <img
                  alt="User avatar"
                  src={hasPhoto ? user.photoURL : FALLBACK_AVATAR}
                  className={hasPhoto ? "" : "scale-[1.4]"}
                />
              </div>
            </div>

            <NavbarMenu onLogoutClick={openLogoutModal} />
          </div>
        </div>
      </div>

      <ConfirmModal
        open={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={handleLogout}
        title="Log out?"
        message="You will need to sign in again to access your account."
        confirmText="Logout"
        variant="error"
        icon={LogOut}
        loading={loggingOut}
      />
    </>
  );
};

export default Navbar;
