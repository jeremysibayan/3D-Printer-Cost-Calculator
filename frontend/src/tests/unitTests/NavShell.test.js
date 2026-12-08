import React from "react";
import { render, screen } from "@testing-library/react";
import NavShell from "../../components/NavShell";

const usePathname = jest.fn();
jest.mock("next/navigation", () => ({ usePathname: () => usePathname() }));
jest.mock("../../components/TopNavDock", () => () => <nav>Navigation dock</nav>);

describe("NavShell", () => {
  test("hides navigation on login and register routes", () => {
    usePathname.mockReturnValue("/login");
    render(<NavShell><p>Page</p></NavShell>);
    expect(screen.getByText("Page")).toBeInTheDocument();
    expect(screen.queryByText("Navigation dock")).not.toBeInTheDocument();
  });

  test("shows navigation on protected routes", () => {
    usePathname.mockReturnValue("/shop");
    render(<NavShell><p>Page</p></NavShell>);
    expect(screen.getByText("Navigation dock")).toBeInTheDocument();
  });
});
