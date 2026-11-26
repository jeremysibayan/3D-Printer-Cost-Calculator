import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";

import CostBuildPage from "./CostBuildPage";
import { calculateTotalCost } from "../api/costCalculatorApi";

jest.mock("../api/costCalculatorApi", () => ({
  calculateTotalCost: jest.fn(),
}));

jest.mock("../components/costBuild/PrinterTab", () => {
  return function MockPrinterTab() {
    return <div>Printer Tab</div>;
  };
});

jest.mock("../components/costBuild/MaterialTab", () => {
  return function MockMaterialTab() {
    return <div>Material Tab</div>;
  };
});

jest.mock("../components/costBuild/JobDetailsTab", () => {
  return function MockJobDetailsTab() {
    return <div>Job Details Tab</div>;
  };
});

jest.mock("../components/costBuild/BusinessTab", () => {
  return function MockBusinessTab() {
    return <div>Business Tab</div>;
  };
});

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

describe("CostBuildPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    calculateTotalCost.mockResolvedValue({
      summary_breakdown: {
        total_cost: "12.50",
        recommended_price: "20.00",
      },
      cost_breakdown: {
        material_cost: "4.00",
        electricity_cost: "2.00",
        labor_cost: "3.50",
        overhead_cost: "3.00",
      },
      quote_recommendation: {
        recommended_price: "20.00",
        profit_margin_percent: "50",
      },
      margin_sensitivity: {
        at_10_percent: "13.75",
        at_20_percent: "15.00",
        at_30_percent: "16.25",
      },
    });
  });

  test("renders the cost calculator page", () => {
    render(
      <MemoryRouter>
        <CostBuildPage />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", {
        name: /cost analysis/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /calculate cost/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("Printer Tab")).toBeInTheDocument();
  });

  test("switches between calculator tabs", () => {
    render(
      <MemoryRouter>
        <CostBuildPage />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /material/i })
    );

    expect(screen.getByText("Material Tab")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /business/i })
    );

    expect(screen.getByText("Business Tab")).toBeInTheDocument();
  });

  test("calculates and displays cost results", async () => {
    render(
      <MemoryRouter>
        <CostBuildPage />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /calculate cost/i,
      })
    );

    await waitFor(() => {
      expect(calculateTotalCost).toHaveBeenCalled();
    });

    expect(
      await screen.findByText("Total Cost: $12.50")
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("Recommended Price: $20.00")
    ).toHaveLength(2);
  });
});