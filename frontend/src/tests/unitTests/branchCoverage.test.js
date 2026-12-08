import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SavedBuildCard from "../../components/saved-builds/SavedBuildCard";
import ProductCard from "../../components/ProductCard";
import LoginModal from "../../components/LoginModal";
import ShopFilters from "../../components/ShopFilters";
import { useAuth } from "../../context/AuthContext";

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));

const config = {
  printer: { model_name: "Prusa", power_consumption_watts: 100, number_of_printers: 1, overhead_rate: 5 },
  material: { material_type: "PLA", cost_per_gram_or_ml: 0.2, estimated_weight_grams: 50 },
  job_details: { desired_strength: "Medium", infill_percentage: 20, estimated_print_time_hours: 2, support_material_grams: 5, copy_quantity: 1 },
  business: { electricity_rate: 0.1, labor_hours: 1, labor_rate: 15, target_profit_margin: 50 },
};

describe("additional branch coverage", () => {
  test("handles missing and invalid saved-build dates and costs", () => {
    render(<SavedBuildCard build={{ id: 1, config_name: "No cost", number_of_times_built: 0, date_last_used: "invalid", build_cost: null, configuration: config }} onLoad={jest.fn()} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText(/never/i)).toBeInTheDocument();
    expect(screen.getByText(/not calculated/i)).toBeInTheDocument();
  });

  test("handles product location, request, delete, and navigation actions", () => {
    render(<ProductCard item={{ id: 4, title: "Model", base_price: 20, vendor: { address: { city: "Buffalo" } }, isFeatured: false }} distance="" onRequestQuote={jest.fn()} onDelete={jest.fn()} canDelete />);
    expect(screen.getByText(/from buffalo/i)).toBeInTheDocument();
    expect(screen.queryByText("Featured")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Request Quote" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("button", { name: "View More" })).toBeInTheDocument();
  });

  test("uses onClose when login succeeds without onSuccess", async () => {
    const onClose = jest.fn();
    useAuth.mockReturnValue({ login: jest.fn().mockResolvedValue({}) });
    render(<LoginModal isOpen onClose={onClose} />);
    fireEvent.change(screen.getByLabelText(/username or email/i), { target: { value: "user" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Log In" }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  test("updates sliders, toggles material, and toggles category off", () => {
    const filters = { budget: 100, shippingDistance: 100, materials: ["PLA"], category: "Home Decor", showOnlyMine: false };
    const setFilters = jest.fn();
    render(<ShopFilters filters={filters} setFilters={setFilters} isVendor={false} sortBy="featured" setSortBy={jest.fn()} />);
    fireEvent.change(screen.getByLabelText("Max Budget"), { target: { value: "200" } });
    fireEvent.change(screen.getByLabelText("Shipping Distance"), { target: { value: "300" } });
    fireEvent.click(screen.getByText("PLA"));
    fireEvent.click(screen.getByRole("button", { name: "Home Decor" }));
    expect(setFilters).toHaveBeenCalledTimes(4);
  });
});
