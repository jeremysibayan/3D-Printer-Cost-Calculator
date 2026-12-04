import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import ShopPage from "../pages/ShopPage";
import { useAuth } from "../context/AuthContext";
import {
  getAllShopList,
  vendorCreateProduct,
} from "../api/shopApi";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("../api/shopApi", () => ({
  customerRequestProduct: jest.fn(),
  getAllShopList: jest.fn(),
  vendorCreateProduct: jest.fn(),
}));

jest.mock("../components/ShopFilters", () => {
  return function MockShopFilters() {
    return <div>Shop Filters</div>;
  };
});

jest.mock("../components/ProductCard", () => {
  return function MockProductCard({ item }) {
    return (
      <div data-testid="product-card">
        {item.title}
      </div>
    );
  };
});

jest.mock("../components/CommissionModal", () => {
  return function MockCommissionModal() {
    return null;
  };
});

describe("ShopPage", () => {
  const listing = {
    id: 1,
    title: "Calibration Benchy",
    description: "A sample 3D print.",
    material_type: "PLA",
    base_price: 15,
    estimated_delivery_days: 3,
    category: "Figurines & Miniatures",
  };

  beforeEach(() => {
    jest.clearAllMocks();

    useAuth.mockReturnValue({
      user: {
        role: "client",
      },
    });

    getAllShopList.mockResolvedValue([listing]);
  });

  test("loads and displays available shop listings", async () => {
    render(<ShopPage />);

    expect(
      await screen.findByRole("heading", {
        name: /shop & commissions/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Calibration Benchy")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Available Listings (1)")
    ).toBeInTheDocument();

    expect(getAllShopList).toHaveBeenCalled();
  });

  test("allows vendors to create a listing", async () => {
    useAuth.mockReturnValue({
      user: {
        role: "vendor",
      },
    });

    vendorCreateProduct.mockResolvedValueOnce({});

    render(<ShopPage />);

    await screen.findByText("Calibration Benchy");

    fireEvent.click(
      screen.getByRole("button", {
        name: /\+ create listing/i,
      })
    );

    fireEvent.change(
      screen.getByPlaceholderText("e.g. Calibration Benchy"),
      {
        target: {
          value: "New Test Listing",
        },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText(
        /describe dimensions/i
      ),
      {
        target: {
          value: "A new test product.",
        },
      }
    );

    fireEvent.change(
      screen.getByPlaceholderText("e.g. 15"),
      {
        target: {
          value: "25",
        },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /publish listing/i,
      })
    );

    await waitFor(() => {
      expect(vendorCreateProduct).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "New Test Listing",
          description: "A new test product.",
          base_price: 25,
          price: 25,
        })
      );
    });
  });

  test("displays an error when shop listings fail to load", async () => {
    getAllShopList.mockRejectedValueOnce({
      response: {
        data: {
          detail: "Shop service unavailable.",
        },
      },
    });

    render(<ShopPage />);

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Shop service unavailable.");
  });
});