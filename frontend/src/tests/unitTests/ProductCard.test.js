import React from "react";
import { render, screen } from "@testing-library/react";
import ProductCard from "../../components/ProductCard";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

describe("ProductCard", () => {
  test("renders a product listing", () => {
    render(<ProductCard item={{ id: 1, title: "Dragon", description: "A model", base_price: 20 }} />);
    expect(screen.getByText("Dragon")).toBeInTheDocument();
    expect(screen.getByText("$20")).toBeInTheDocument();
  });
});
