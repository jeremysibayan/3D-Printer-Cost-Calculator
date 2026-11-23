import React from "react";
import {
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import NavigationDock from "./TopNavDock";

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
      {/* Use the universal top nav dock */}
      <header>
        <NavigationDock />
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;