import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import ShopPage from "../../components/pages/ShopPage";
import { getAllShopList } from "../../api/shopApi";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../api/shopApi", () => ({ getAllShopList: jest.fn(), customerRequestProduct: jest.fn(), vendorCreateProduct: jest.fn(), deleteCertainShoplist: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../components/ShopFilters", () => () => <div>Shop filters</div>);
jest.mock("../../components/ProductCard", () => ({ item }) => <div>Product: {item.title}</div>);
jest.mock("../../components/CommissionModal", () => () => null);
jest.mock("../../components/LoginModal", () => () => null);

describe("ShopPage", () => {
  beforeEach(() => { jest.clearAllMocks(); useAuth.mockReturnValue({ user: { role: "client" } }); });

  test("loads and displays shop listings", async () => {
    getAllShopList.mockResolvedValue([{ id: 1, title: "Dragon model", price: 20 }]);
    render(<ShopPage />);
    await waitFor(() => expect(screen.getByRole("heading", { name: /shop & commissions/i })).toBeInTheDocument());
    expect(screen.getByText("Product: Dragon model")).toBeInTheDocument();
    expect(screen.getByText("Shop filters")).toBeInTheDocument();
  });

  test("shows an API error", async () => {
    getAllShopList.mockRejectedValue({ response: { data: { detail: "Shop unavailable" } } });
    render(<ShopPage />);
    expect(await screen.findByText("Shop unavailable")).toBeInTheDocument();
  });
});
