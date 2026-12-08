import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { createNewUser, getCurrentUserInfo, loginUser, refreshAccessToken } from "../../api/userApi";

jest.mock("../../api/userApi", () => ({
  createNewUser: jest.fn(),
  getCurrentUserInfo: jest.fn(),
  loginUser: jest.fn(),
  refreshAccessToken: jest.fn(),
}));

function AuthProbe() {
  const { loading, user, isAuthenticated, login, register, logout } = useAuth();
  return <div>
    <output data-testid="status">{loading ? "loading" : isAuthenticated ? "authenticated" : "anonymous"}</output>
    <output data-testid="user">{user?.username || "none"}</output>
    <button onClick={() => login({ username_or_email: "cedric", password: "password123" })}>Login</button>
    <button onClick={() => register({ username: "new-user" })}>Register</button>
    <button onClick={logout}>Logout</button>
  </div>;
}

describe("authentication integration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.localStorage.clear();
    getCurrentUserInfo.mockResolvedValue({ username: "cedric", role: "client" });
  });

  test("connects login, token storage, and current-user fetching", async () => {
    loginUser.mockResolvedValue({ access_token: "access", refresh_token: "refresh" });
    render(<AuthProvider><AuthProbe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("anonymous"));
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("authenticated"));
    expect(screen.getByTestId("user")).toHaveTextContent("cedric");
    expect(window.localStorage.getItem("token")).toBe("access");
    expect(getCurrentUserInfo).toHaveBeenCalled();
  });

  test("connects registration and logout", async () => {
    createNewUser.mockResolvedValue({ id: 10 });
    loginUser.mockResolvedValue({ access_token: "access", refresh_token: "refresh" });
    render(<AuthProvider><AuthProbe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("anonymous"));
    fireEvent.click(screen.getByRole("button", { name: "Register" }));
    await waitFor(() => expect(createNewUser).toHaveBeenCalledWith({ username: "new-user" }));
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
    await waitFor(() => expect(window.localStorage.getItem("token")).toBe("access"));
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(window.localStorage.getItem("token")).toBeNull();
  });

  test("refreshes a session when only a refresh token exists", async () => {
    window.localStorage.setItem("refresh_token", "old-refresh");
    refreshAccessToken.mockResolvedValue({ access_token: "new-access", refresh_token: "new-refresh" });
    render(<AuthProvider><AuthProbe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("authenticated"));
    expect(refreshAccessToken).toHaveBeenCalledWith("old-refresh");
  });
});
