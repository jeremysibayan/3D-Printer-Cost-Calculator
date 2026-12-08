import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import UserProfile from "../../components/UserProfile";
import api from "../../api/api";

jest.mock("../../api/api", () => ({ get: jest.fn() }));

describe("UserProfile", () => {
  beforeEach(() => { jest.clearAllMocks(); window.localStorage.clear(); });

  test("loads and displays the current user", async () => {
    window.localStorage.setItem("token", "test-token");
    api.get.mockResolvedValue({ data: { name: "Cedric" } });
    render(<UserProfile />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Cedric" })).toBeInTheDocument());
    expect(api.get).toHaveBeenCalledWith("/users/me", { headers: { Authorization: "Bearer test-token" } });
  });
});
