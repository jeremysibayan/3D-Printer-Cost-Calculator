import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import AppLayout from "../../components/AppLayout";
import { useAuth } from "../../context/AuthContext";

const replace = jest.fn();
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
jest.mock("../../components/TopNavDock", () => () => <nav>Navigation</nav>);

describe("AppLayout", () => {
  test("renders its children", () => {
    useAuth.mockReturnValue({ logout: jest.fn() });
    render(<AppLayout><p>Page content</p></AppLayout>);
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });
});
