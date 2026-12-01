import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";

import LoginPage from "./LoginPage";
import { useAuth } from "../context/AuthContext";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("LoginPage", () => {
  let mockLogin;

  beforeEach(() => {
    jest.clearAllMocks();

    mockLogin = jest.fn();

    useAuth.mockReturnValue({
      login: mockLogin,
    });
  });

  test("renders the login form", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /log in/i })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/username or email/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/password/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /log in/i })
    ).toBeInTheDocument();
  });

  test("logs in and navigates to the cost calculator", async () => {
    mockLogin.mockResolvedValueOnce({
      access_token: "test-token",
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByLabelText(/username or email/i),
      {
        target: {
          value: "testuser",
        },
      }
    );

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: {
        value: "password123",
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /log in/i })
    );

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        username_or_email: "testuser",
        password: "password123",
      });

      expect(mockNavigate).toHaveBeenCalledWith("/build-cost");
    });

  });

  test("displays an error when login fails", async () => {
    mockLogin.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Invalid username or password.",
        },
      },
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(
      screen.getByLabelText(/username or email/i),
      {
        target: {
          value: "wronguser",
        },
      }
    );

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: {
        value: "wrongpassword",
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /log in/i })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Invalid username or password.");

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});