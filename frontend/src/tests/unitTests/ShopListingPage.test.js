import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ShopListingPage from "../../components/pages/ShopListingPage";
import { getCertainShoplist } from "../../api/shopApi";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../api/shopApi", () => ({ getCertainShoplist: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useParams: () => ({ listingId: "3" }) }));
jest.mock("next/link", () => ({ children, ...props }) => <a {...props}>{children}</a>);
jest.mock("../../components/LoginModal", () => ({ isOpen }) => isOpen ? <div>Login modal</div> : null);
jest.mock("../../components/CommissionModal", () => ({ isOpen }) => isOpen ? <div>Commission modal</div> : null);

describe("ShopListingPage", () => {
  beforeEach(() => { jest.clearAllMocks(); useAuth.mockReturnValue({ user: null }); });

  test("loads a listing and asks anonymous users to log in", async () => {
    getCertainShoplist.mockResolvedValue({ title: "Dragon", description: "Model", material_type: "PLA", base_price: 20 });
    render(<ShopListingPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: "Dragon" })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /request quote/i }));
    expect(screen.getByText("Login modal")).toBeInTheDocument();
  });

  test("shows an error when a listing cannot load", async () => {
    getCertainShoplist.mockRejectedValue(new Error("Not found"));
    render(<ShopListingPage />);
    expect(await screen.findByText(/unable to load this product listing/i)).toBeInTheDocument();
  });
});
