import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import ProtectedRoute from "../../components/ProtectedRoute";
import { useAuth } from "../../context/AuthContext";

const replace = jest.fn();
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace }), usePathname: () => "/build-cost" }));

describe("ProtectedRoute", () => {
  beforeEach(() => jest.clearAllMocks());
  test("shows loading state", () => { useAuth.mockReturnValue({ loading: true }); render(<ProtectedRoute><p>Private</p></ProtectedRoute>); expect(screen.getByText(/checking authentication/i)).toBeInTheDocument(); });
  test("redirects unauthenticated users", async () => { useAuth.mockReturnValue({ loading: false, isAuthenticated: false }); render(<ProtectedRoute><p>Private</p></ProtectedRoute>); await waitFor(() => expect(replace).toHaveBeenCalledWith("/login?from=%2Fbuild-cost")); });
  test("renders authorized content", () => { useAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: "vendor" } }); render(<ProtectedRoute allowedRoles={["vendor"]}><p>Private</p></ProtectedRoute>); expect(screen.getByText("Private")).toBeInTheDocument(); });
});
