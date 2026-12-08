import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import Profile from "../../components/pages/Profile";
import { getCurrentUserInfo } from "../../api/userApi";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../api/userApi", () => ({ getCurrentUserInfo: jest.fn(), updateCurrentUserInfo: jest.fn(), uploadProfilePicture: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace: jest.fn() }) }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn() } }));

describe("Profile", () => {
  beforeEach(() => { jest.clearAllMocks(); useAuth.mockReturnValue({ logout: jest.fn() }); });

  test("loads and displays the user profile", async () => {
    getCurrentUserInfo.mockResolvedValue({ username: "cedric", email: "cedric@example.com", role: "client", address: {} });
    render(<Profile />);
    expect(screen.getByText(/loading profile/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: /my profile/i })).toBeInTheDocument());
    expect(screen.getByLabelText(/username/i)).toHaveValue("cedric");
    expect(screen.getByLabelText(/email/i)).toHaveValue("cedric@example.com");
  });

  test("shows an error when the profile cannot load", async () => {
    getCurrentUserInfo.mockRejectedValue({ response: { data: { detail: "Profile unavailable" } } });
    render(<Profile />);
    expect(await screen.findByText(/profile information could not be loaded/i)).toBeInTheDocument();
  });
});
