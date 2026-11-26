import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import "./TopNavDock.css";
import logo from "../assets/loginLogo.png";

function NavigationDock() {
  /* Code after return is what shown on screen */
  return (
    /* Tell the site that this dock is used to navigate the site  */
    <nav className="navigation-dock">
      {/* Dock website logo */}
      <Link to="/build-cost" className="dock-logo"> 
          <img src={logo} alt="PrintCost logo" />
      </Link>
      {/* Control arrangement of links */}
      <div className="dock-links">
        
        <NavLink to="/build-cost">
          Calculate 
        </NavLink>

        <NavLink to="/shop">
          Shop
        </NavLink>

        <NavLink to="/print-queue">
          Print Queue
        </NavLink>

        <NavLink to="/saved-builds">
          Saved Builds
        </NavLink>

      </div>

      <Link to="/profile" className="account-button">
        Account
      </Link>
    </nav>
  );
}

export default NavigationDock;