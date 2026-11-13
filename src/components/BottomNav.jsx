import { NavLink, useLocation } from "react-router";
import { NAV_LINKS } from "../utils/navLinks";

const BottomNav = () => {
  const { pathname } = useLocation();
  const activeIndex = NAV_LINKS.findIndex(({ to }) => pathname.startsWith(to));
  const count = NAV_LINKS.length;

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 sm:hidden"
    >
      <ul className="relative flex items-center rounded-full border border-base-content/10 bg-base-200/70 p-1.5 shadow-lg backdrop-blur-xl">
        {/* sliding highlight */}
        <span
          aria-hidden
          className="absolute inset-y-1.5 left-1.5 rounded-full bg-base-300 shadow-sm transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - 0.75rem) / ${count})`,
            transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
            opacity: activeIndex === -1 ? 0 : 1,
          }}
        />

        {NAV_LINKS.map(({ to, label, Icon }) => (
          <li key={to} className="relative z-10 flex-1">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-full px-3 py-2 text-xs font-medium transition-colors duration-300 ${
                  isActive ? "text-primary" : "text-base-content/70"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    className={`transition-transform duration-300 ${
                      isActive ? "scale-110" : ""
                    }`}
                  />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BottomNav;