import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import {
  MemoryRouter,
  useNavigate,
} from "react-router-dom";

import RegisterPage from "./RegisterPage";
import { useAuth } from "../context/AuthContext";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const renderRegisterPage = () => {
  return render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>
  );
};

describe("RegisterPage", () => {
  let mockRegister;

  beforeEach(() => {
    jest.clearAllMocks();

    mockRegister = jest.fn();

    useAuth.mockReturnValue({
      register: mockRegister,
    });
  });

  test("renders the registration form", () => {
    renderRegisterPage();

    expect(
      screen.getByRole("heading", {
        name: /create an account/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/account type/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /register/i })
    ).toBeInTheDocument();
  });

  test("registers a user and navigates to login", async () => {
    mockRegister.mockResolvedValueOnce({});

    renderRegisterPage();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "newuser" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "newuser@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.change(screen.getByLabelText(/account type/i), {
      target: { value: "vendor" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /register/i })
    );

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        username: "newuser",
        email: "newuser@example.com",
        password: "password123",
        role: "vendor",
      });

      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
  });

  test("displays an error when registration fails", async () => {
    mockRegister.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Username already exists.",
        },
      },
    });

    renderRegisterPage();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "existinguser" },
    });

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "existing@example.com" },
    });

    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /register/i })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Username already exists.");

    expect(mockNavigate).not.toHaveBeenCalled();
  });
});