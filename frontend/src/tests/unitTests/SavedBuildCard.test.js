import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import SavedBuildCard from "../../components/saved-builds/SavedBuildCard";

const build = {
  id: 1,
  config_name: "Desk Printer",
  number_of_times_built: 2,
  date_last_used: null,
  build_cost: 12.5,
  configuration: {
    printer: { model_name: "Prusa", power_consumption_watts: 100, number_of_printers: 1, overhead_rate: 5 },
    material: { material_type: "PLA", cost_per_gram_or_ml: 0.2, estimated_weight_grams: 50 },
    job_details: { desired_strength: "Medium", infill_percentage: 20, estimated_print_time_hours: 2, support_material_grams: 5, copy_quantity: 1 },
    business: { electricity_rate: 0.1, labor_hours: 1, labor_rate: 15, target_profit_margin: 50 },
  },
};

describe("SavedBuildCard", () => {
  test("renders build information and expands configuration", () => {
    const onLoad = jest.fn();
    render(<SavedBuildCard build={build} onLoad={onLoad} onEdit={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByRole("heading", { name: "Desk Printer" })).toBeInTheDocument();
    expect(screen.getByText("$12.50")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /view configurations/i }));
    expect(screen.getByText(/model: prusa/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Load" }));
    expect(onLoad).toHaveBeenCalledWith(1);
  });
});
