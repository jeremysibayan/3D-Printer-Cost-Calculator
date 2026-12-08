import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import BusinessTab from "../../components/costBuild/BusinessTab";
import JobDetailsTab from "../../components/costBuild/JobDetailsTab";
import MaterialTab from "../../components/costBuild/MaterialTab";
import PrinterTab from "../../components/costBuild/PrinterTab";

const data = { model_name: "", power_consumption_watts: "", number_of_printers: "", overhead_rate: "", material_type: "", cost_per_gram_or_ml: "", estimated_weight_grams: "", desired_strength: "", infill_percentage: "", estimated_print_time_hours: "", support_material_grams: "", copy_quantity: "", electricity_rate: "", labor_hours: "", labor_rate: "", target_profit_margin: 50 };

describe("cost build tabs", () => {
  test("renders printer and business inputs", () => {
    const onChange = jest.fn();
    render(<><PrinterTab data={data} onChange={onChange} /><BusinessTab data={data} onChange={onChange} /></>);
    expect(screen.getByText("PRINTER INFORMATION")).toBeInTheDocument();
    expect(screen.getByText("BUSINESS DETAILS")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "75" } });
    expect(onChange).toHaveBeenCalled();
  });

  test("selects material and strength options", () => {
    const onChange = jest.fn();
    render(<><MaterialTab data={data} onChange={onChange} /><JobDetailsTab data={data} onChange={onChange} /></>);
    fireEvent.click(screen.getByRole("button", { name: "PETG" }));
    fireEvent.click(screen.getByRole("button", { name: "Strong" }));
    expect(onChange).toHaveBeenCalledWith({ target: { name: "material_type", value: "PETG" } });
    expect(onChange).toHaveBeenCalledWith({ target: { name: "desired_strength", value: "strong" } });
    expect(onChange).toHaveBeenCalledWith({ target: { name: "infill_percentage", value: 40 } });
  });
});
