"use client";

import Link from "next/link";

import "./TopNavDock.css";
import logo from "../assets/loginLogo.png";
import { useAuth } from "../context/AuthContext";

function NavigationDock() {
  const { user } = useAuth();
  const isVendor = user?.role === "vendor";
  const isClient = user?.role === "client";
  const isLoggedIn = isVendor || isClient;

  return (
    <nav className="navigation-dock">
      
      <div className="dock-logo">
        <img src={logo.src} alt="PrintCost logo" />
      </div>

      <div className="dock-links">
        {isVendor && (
          <Link href="/build-cost">
            Calculate
          </Link>
        )}

        {isLoggedIn && (
          <Link href="/commission-requests">
            Requests
          </Link>
        )}

        {isLoggedIn && (
          <Link href="/shop">
            Shop
          </Link>
        )}

        {isLoggedIn && (
          <Link href="/print-queue">
            Print Queue
          </Link>
        )}

        {isVendor && (
          <Link href="/saved-builds">
            Saved Builds
          </Link>
        )}
      </div>

      {isLoggedIn && (
        <Link
          href="/profile"
          className="account-button"
        >
          Account
        </Link>
      )}

      {!isLoggedIn && (
        <Link
          href="/login"
          className="account-button"
        >
          Login
        </Link>
      )}
    </nav>
  );
}

export default NavigationDock;