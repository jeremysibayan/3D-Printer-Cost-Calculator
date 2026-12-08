import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import RegisterPage from "../../components/pages/RegisterPage";
import { useAuth } from "../../context/AuthContext";

const push = jest.fn();
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("RegisterPage", () => {
  beforeEach(() => { jest.clearAllMocks(); useAuth.mockReturnValue({ register: jest.fn() }); });

  test("registers a client account", async () => {
    const register = jest.fn().mockResolvedValue({ id: 1 });
    useAuth.mockReturnValue({ register });
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "cedric" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "cedric@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
    await waitFor(() => expect(register).toHaveBeenCalledWith({ username: "cedric", email: "cedric@example.com", password: "password123", role: "client" }));
    expect(push).toHaveBeenCalledWith("/login");
  });

  test("displays registration errors", async () => {
    useAuth.mockReturnValue({ register: jest.fn().mockRejectedValue({ response: { data: { detail: "Email already exists" } } }) });
    render(<RegisterPage />);
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "cedric" } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "cedric@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /register/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email already exists");
  });
});
