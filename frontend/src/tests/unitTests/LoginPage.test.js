import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginPage from "../../components/pages/LoginPage";
import { useAuth } from "../../context/AuthContext";

const push = jest.fn();

jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("next/image", () => (props) => <img {...props} />);

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ login: jest.fn() });
  });

  test("renders accessible login fields", () => {
    render(<LoginPage />);
    expect(screen.getByRole("heading", { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/username or email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  test("submits credentials and navigates", async () => {
    const login = jest.fn().mockResolvedValue({ access_token: "token" });
    useAuth.mockReturnValue({ login });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/username or email/i), { target: { value: "cedric" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    await waitFor(() => expect(login).toHaveBeenCalledWith({ username_or_email: "cedric", password: "password123" }));
    expect(push).toHaveBeenCalledWith("/build-cost");
  });

  test("shows the backend error when login fails", async () => {
    useAuth.mockReturnValue({ login: jest.fn().mockRejectedValue({ response: { data: { detail: "Invalid credentials" } } }) });
    render(<LoginPage />);
    fireEvent.change(screen.getByLabelText(/username or email/i), { target: { value: "wrong" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "badpassword" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
    expect(push).not.toHaveBeenCalled();
  });
});
