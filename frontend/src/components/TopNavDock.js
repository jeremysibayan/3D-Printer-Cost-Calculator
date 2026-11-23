import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./TopNavDock.css";
import logo from "../assets/loginLogo.png";

function NavigationDock() {
  /* Code after return is what shown on screen */
  return (
    /* Tell the site that this dock is used to navigate the site  */
    <nav className="navigation-dock">
      {/* Dock website logo */}
      <Link to="/dashboard" className="dock-logo"> 
          <img src={logo} alt="PrintCost logo" />
      </Link>
      {/* Control arrangement of links */}
      <div className="dock-links">
        
        <Link to="/build-cost">
          Calculate Cost
        </Link>

        <Link to="/shop">
          Shop
        </Link>

        <Link to="/print-queue">
          Print Queue
        </Link>

        <Link to="/saved-builds">
          Saved Builds
        </Link>
      </div>

      <Link to="/profile" className="account-button">
        Account
      </Link>
    </nav>
  );
}

export default NavigationDock;