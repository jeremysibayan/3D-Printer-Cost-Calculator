import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginModal from "../../components/LoginModal";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));

describe("LoginModal", () => {
  beforeEach(() => { jest.clearAllMocks(); });

  test("does not render when closed", () => {
    useAuth.mockReturnValue({ login: jest.fn() });
    const { container } = render(<LoginModal isOpen={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("submits login and calls success callback", async () => {
    const login = jest.fn().mockResolvedValue({});
    const onSuccess = jest.fn();
    useAuth.mockReturnValue({ login });
    render(<LoginModal isOpen onClose={jest.fn()} onSuccess={onSuccess} />);
    fireEvent.change(screen.getByLabelText(/username or email/i), { target: { value: "cedric" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Log In" }));
    await waitFor(() => expect(login).toHaveBeenCalledWith({ username_or_email: "cedric", password: "password123" }));
    expect(onSuccess).toHaveBeenCalled();
  });

  test("shows login errors", async () => {
    useAuth.mockReturnValue({ login: jest.fn().mockRejectedValue({ response: { data: { detail: "Invalid login" } } }) });
    render(<LoginModal isOpen onClose={jest.fn()} />);
    fireEvent.change(screen.getByLabelText(/username or email/i), { target: { value: "wrong" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "wrong-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Log In" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid login");
  });
});
