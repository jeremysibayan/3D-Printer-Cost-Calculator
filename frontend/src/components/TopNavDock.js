import React from "react";
import { Link, NavLink, } from "react-router-dom";

import "./TopNavDock.css";
import logo from "../assets/loginLogo.png";
import { useAuth } from "../context/AuthContext";

function NavigationDock() {
  const { user } = useAuth();

  const isVendor = user?.role === "vendor";

  return (
    <nav className="navigation-dock">
      <div className="dock-logo">
        <img src={logo} alt="PrintCost logo" />
      </div>

      <div className="dock-links">
        {isVendor && (
          <NavLink to="/build-cost">
            Calculate
          </NavLink>
        )}

        <NavLink to="/commission-requests">
          Requests
        </NavLink>

        <NavLink to="/shop">
          Shop
        </NavLink>

        <NavLink to="/print-queue">
          Print Queue
        </NavLink>

        {isVendor && (
          <NavLink to="/saved-builds">
            Saved Builds
          </NavLink>
        )}
      </div>

      <Link
        to="/profile"
        className="account-button"
      >
        Account
      </Link>
    </nav>
  );
}

export default NavigationDock;