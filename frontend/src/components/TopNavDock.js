"use client";

import Link from "next/link";

import "./TopNavDock.css";
import logo from "../assets/loginLogo.png";
import { useAuth } from "../context/AuthContext";

function NavigationDock() {
  const { user } = useAuth();
  const isVendor = user?.role === "vendor";

  return (
    <nav className="navigation-dock">
      <div className="dock-logo">
        <img src={logo.src} alt="PrintCost logo" />
        <span> 
          PrintCost
        </span>
      </div>

      <div className="dock-links">
        {isVendor && (
          <Link href="/build-cost">
            Calculate
          </Link>
        )}

        <Link href="/commission-requests">
          Requests
        </Link>

        <Link href="/shop">
          Shop
        </Link>

        <Link href="/print-queue">
          Print Queue
        </Link>

        {isVendor && (
          <Link href="/saved-builds">
            Saved Builds
          </Link>
        )}
      </div>
    {/*Account button*/}
      <Link
        href="/account"
        className="account-button"
        aria-label="Open account page"
        title={user?.username || "Account"}
      >
        {user?.username?.charAt(0).toUpperCase() || "?"}
      </Link>
    </nav>
  );
}

export default NavigationDock;