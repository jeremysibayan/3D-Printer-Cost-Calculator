import React from "react";
import { render, screen } from "@testing-library/react";
import NavigationDock from "../../components/TopNavDock";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ usePathname: () => "/shop" }));
jest.mock("next/link", () => ({ children, ...props }) => <a {...props}>{children}</a>);

describe("TopNavDock", () => {
  test("shows login for anonymous users", () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    render(<NavigationDock />);
    expect(screen.getByRole("link", { name: "Login" })).toBeInTheDocument();
    expect(screen.queryByText("Inbox")).not.toBeInTheDocument();
  });

  test("shows vendor navigation links", () => {
    useAuth.mockReturnValue({ user: { username: "cedric", role: "vendor" }, loading: false });
    render(<NavigationDock />);
    expect(screen.getByText("Calculate")).toBeInTheDocument();
    expect(screen.getByText("Saved Builds")).toBeInTheDocument();
    expect(screen.getByText("Inbox")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open account page" })).toHaveAttribute("href", "/account");
  });
});
