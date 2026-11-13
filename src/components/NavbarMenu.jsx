import { Link } from "react-router";
import { User, Settings, LogOut } from "lucide-react";

function NavbarMenu({ onLogoutClick }) {
  return (
    <ul
      className="menu menu-sm dropdown-content bg-base-200 rounded-box w-56 mt-3.5 shadow-lg z-50"
      tabIndex={-1}
    >
      <li>
        <Link to="/profile">
          <User size={18} />
          Profile
        </Link>
      </li>

      <li>
        <Link to="/settings">
          <Settings size={18} />
          Settings
        </Link>
      </li>

      <li>
        <button onClick={onLogoutClick} className="text-error hover:bg-error/10">
          <LogOut size={18} />
          Logout
        </button>
      </li>
    </ul>
  );
}

export default NavbarMenu;