"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, loading } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!isAuthenticated) {
      router.replace(
        `/login?from=${encodeURIComponent(pathname || "/")}`
      );
      return;
    }

    if (
      allowedRoles &&
      (!user || !allowedRoles.includes(user.role))
    ) {
      router.replace("/shop");
    }
  }, [
    loading,
    isAuthenticated,
    user,
    allowedRoles,
    pathname,
    router,
  ]);

  if (loading) {
    return <p>Checking authentication...</p>;
  }

  if (!isAuthenticated) {
    return <p>Redirecting to login...</p>;
  }

  if (
    allowedRoles &&
    (!user || !allowedRoles.includes(user.role))
  ) {
    return <p>Redirecting...</p>;
  }

  return children;
}

export default ProtectedRoute;