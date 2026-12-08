"use client";

import Link from "next/link";
import "./TopNavDock.css";
import { usePathname } from "next/navigation";
import logo from "../assets/loginLogo.png";
import { useAuth } from "../context/AuthContext";
import React, { useEffect, useState } from "react";
import { getMessages } from "../api/messageApi";

function NavigationDock() {
  const { user, loading } = useAuth();
  const isVendor = user?.role === "vendor";
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    let isMounted = true;

    const loadUnreadCount = async () => {
      try {
        const messages = await getMessages();

        if (isMounted) {
          const unreadMessages = messages.filter(
            (message) =>
              Number(message.recipient_id) === Number(user.id) &&
              Number(message.sender_id) !== Number(user.id) &&
              !message.read_at
          );

          setUnreadCount(unreadMessages.length);
        }
      } catch {

      }
    };

    loadUnreadCount();

    const pollingInterval = window.setInterval(
      loadUnreadCount, 5000
    );

    return () => {
      isMounted = false;
      window.clearInterval(pollingInterval);
    };
}, [user]);

  return (
    <nav className="navigation-dock">
      <Link
        href="/shop"
        className="dock-logo"
        aria-label="Go to shop"
      >
        <img src={logo.src} alt="PrintCost logo" />
        <span>PrintCost</span>
      </Link>

      <div className="dock-links">
        <Link
          href="/shop"
          className={pathname === "/shop" ? "active" : ""}
        >
          Shop
        </Link>

        {user && isVendor && (
          <>
            <Link href="/build-cost"
              className={pathname === "/build-cost" ? "active" : ""}
              >
              Calculate
            </Link>

            <Link
              href="/saved-builds"
              className={pathname === "/saved-builds" ? "active" : ""}
            >
              Saved Builds
            </Link>
          </>
        )}

        {user && (
          <>
            <Link
              href="/commission-requests"
              className={`messages-nav-link ${
                pathname === "/commission-requests" ? "active" : ""
              }`}
            >
              <span className="inbox-label">
                Inbox

                {unreadCount > 0 && (
                  <span className="messages-notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
               </span>
              </Link>

            <Link
              href="/print-queue"
              className={pathname === "/print-queue" ? "active" : ""}
            >
              Print Queue
            </Link>
          </>
        )}
      </div>

      {!loading && user && (
        <Link
          href="/account"
          className="account-button"
          aria-label="Open account page"
          title={user?.username || "Account"}
        >
          {user?.username?.charAt(0).toUpperCase() || "?"}
        </Link>
      )}

      {!loading && !user && (
        <Link
          href="/login"
          className="login-button"
        >
          Login
        </Link>
      )}
    </nav>
  );
}
        

export default NavigationDock;