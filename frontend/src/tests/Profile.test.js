import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useNavigate } from "react-router-dom";

import Profile from "./Profile";
import { useAuth } from "../context/AuthContext";
import {
  getCurrentUserInfo,
  updateCurrentUserInfo,
} from "../api/userApi";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("../api/userApi", () => ({
  getCurrentUserInfo: jest.fn(),
  updateCurrentUserInfo: jest.fn(),
}));

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("Profile page", () => {
  let mockLogout;

  const user = {
    id: 1,
    username: "testuser",
    email: "test@example.com",
    role: "client",
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockLogout = jest.fn();

    useAuth.mockReturnValue({
      logout: mockLogout,
    });

    getCurrentUserInfo.mockResolvedValue(user);
  });

  test("loads and displays the user's profile", async () => {
    render(<Profile />);

    expect(
      await screen.findByRole("heading", { name: /my profile/i })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/username/i)).toHaveValue(
      "testuser"
    );

    expect(screen.getByLabelText(/email/i)).toHaveValue(
      "test@example.com"
    );

    expect(screen.getByText("client")).toBeInTheDocument();
  });

  test("updates the user's profile", async () => {
    const updatedUser = {
      ...user,
      username: "updateduser",
      email: "updated@example.com",
    };

    updateCurrentUserInfo.mockResolvedValue(updatedUser);

    render(<Profile />);

    await screen.findByRole("heading", {
      name: /my profile/i,
    });

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "updateduser" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "updated@example.com" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /save changes/i })
    );

    await waitFor(() => {
      expect(updateCurrentUserInfo).toHaveBeenCalledWith(1, {
        username: "updateduser",
        email: "updated@example.com",
      });
    });

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent("Profile updated successfully.");
  });

  test("logs the user out and navigates to login", async () => {
    render(<Profile />);

    await screen.findByRole("heading", {
      name: /my profile/i,
    });

    fireEvent.click(
      screen.getByRole("button", { name: /log out/i })
    );

    expect(mockLogout).toHaveBeenCalled();

    expect(mockNavigate).toHaveBeenCalledWith("/login", {
      replace: true,
    });
  });
});