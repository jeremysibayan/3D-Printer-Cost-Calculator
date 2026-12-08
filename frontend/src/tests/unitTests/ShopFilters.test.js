import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import ShopFilters from "../../components/ShopFilters";

describe("ShopFilters", () => {
  const initialFilters = { budget: 1000, shippingDistance: 1000, materials: [], category: "", showOnlyMine: false };

  test("updates material, category, and sort selections", () => {
    const setFilters = jest.fn();
    const setSortBy = jest.fn();
    render(<ShopFilters filters={initialFilters} setFilters={setFilters} isVendor={false} sortBy="featured" setSortBy={setSortBy} />);
    fireEvent.click(screen.getByText("PLA"));
    fireEvent.click(screen.getByRole("button", { name: "Home Decor" }));
    fireEvent.change(screen.getByLabelText("Sort By"), { target: { value: "price_asc" } });
    expect(setFilters).toHaveBeenCalled();
    expect(setSortBy).toHaveBeenCalledWith("price_asc");
  });

  test("shows vendor controls and resets filters", () => {
    const setFilters = jest.fn();
    const setSortBy = jest.fn();
    render(<ShopFilters filters={initialFilters} setFilters={setFilters} isVendor sortBy="price_asc" setSortBy={setSortBy} />);
    fireEvent.click(screen.getByText("Only show my listings"));
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(setFilters).toHaveBeenCalledWith(initialFilters);
    expect(setSortBy).toHaveBeenCalledWith("featured");
  });
});
