import React from "react";
import {
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function AppLayout() {
  const {
    user,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div>
      <header>
        <nav>
          <Link to="/dashboard">
            PrintCost
          </Link>

          <Link to="/dashboard">
            Dashboard
          </Link>

          <span>
            {user ? `Signed in as ${user.username}` : "Signed in"}
          </span>

          <button type="button" onClick={handleLogout}>
            Log Out
          </button>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;