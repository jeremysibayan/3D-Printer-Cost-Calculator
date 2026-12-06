// This component is responsible for rendering the navigation dock (top navigation bar) on all pages except for the login and register pages.
"use client";

import { usePathname } from "next/navigation";
import NavigationDock from "./TopNavDock";

const AUTH_ROUTES = ["/login", "/register"];

export default function NavShell({ children }) {
  const pathname = usePathname();
  const showDock = !AUTH_ROUTES.includes(pathname);

  return (
    <>
      {showDock && (
        <header>
          <NavigationDock />
        </header>
      )}
      {children}
    </>
  );
}