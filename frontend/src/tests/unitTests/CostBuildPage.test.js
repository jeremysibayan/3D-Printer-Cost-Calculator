import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import CostBuildPage from "../../components/pages/CostBuildPage";
import { calculateTotalCost } from "../../api/costCalculatorApi";

jest.mock("../../api/costCalculatorApi", () => ({ calculateTotalCost: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn() } }));
jest.mock("../../components/costBuild/PrinterTab", () => () => <div>Printer tab</div>);
jest.mock("../../components/costBuild/MaterialTab", () => () => <div>Material tab</div>);
jest.mock("../../components/costBuild/JobDetailsTab", () => () => <div>Job details tab</div>);
jest.mock("../../components/costBuild/BusinessTab", () => () => <div>Business tab</div>);

describe("CostBuildPage", () => {
  beforeEach(() => { jest.clearAllMocks(); sessionStorage.clear(); });

  test("renders the calculator and printer tab", () => {
    render(<CostBuildPage />);
    expect(screen.getByRole("heading", { name: /build \/ calculate page/i })).toBeInTheDocument();
    expect(screen.getByText("Printer tab")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /calculate cost/i })).toBeInTheDocument();
  });

  test("disables saving until a cost is calculated", () => {
    render(<CostBuildPage />);
    expect(screen.getByRole("button", { name: /save current/i })).toBeDisabled();
    expect(screen.getByText(/calculate the cost to see the breakdown/i)).toBeInTheDocument();
    expect(calculateTotalCost).not.toHaveBeenCalled();
  });

  test("switches calculator tabs", () => {
    render(<CostBuildPage />);
    fireEvent.click(screen.getByRole("button", { name: /material/i }));
    expect(screen.getByText("Material tab")).toBeInTheDocument();
  });
});
