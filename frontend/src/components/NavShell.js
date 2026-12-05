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