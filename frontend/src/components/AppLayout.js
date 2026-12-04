"use client";

import { useRouter } from "next/navigation";

import { useAuth } from "../context/AuthContext";
import NavigationDock from "./TopNavDock";

function AppLayout({ children }) {
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div>
      <header>
        <NavigationDock />
      </header>

      <main>{children}</main>
    </div>
  );
}

export default AppLayout;