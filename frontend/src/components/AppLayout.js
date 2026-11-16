import React from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navigationLinks = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/calculator", label: "Cost Calculator" },
    { path: "/saved-builds", label: "Saved Builds" },
    { path: "/print-queue", label: "Print Queue" },
    { path: "/shop", label: "Shop" },
  ];

  return (
    <div>
      <header>
        <NavLink to="/dashboard">
          <strong>PrintCost</strong>
        </NavLink>

        <nav aria-label="Main navigation">
          {navigationLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div>
          <NavLink to="/profile">
            {user?.username || "Profile"}
          </NavLink>

          <button type="button" onClick={handleLogout}>
            Log Out
          </button>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;