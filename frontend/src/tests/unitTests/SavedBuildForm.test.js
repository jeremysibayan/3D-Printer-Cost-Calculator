import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SavedBuildForm from "../../components/saved-builds/SavedBuildForm";

describe("SavedBuildForm", () => {
  test("requires a configuration name", async () => {
    const { container } = render(<SavedBuildForm onSubmit={jest.fn()} onCancel={jest.fn()} />);
    fireEvent.submit(container.querySelector("form"));
    expect(await screen.findByText(/please enter a configuration name/i)).toBeInTheDocument();
  });

  test("submits an edited build", async () => {
    const onSubmit = jest.fn();
    const { container } = render(<SavedBuildForm initialBuild={{
      id: 1,
      config_name: "Old name",
      configuration: {
        printer: { model_name: "Prusa", power_consumption_watts: 100, number_of_printers: 1, overhead_rate: 5 },
        material: { material_type: "PLA", cost_per_gram_or_ml: 0.2, estimated_weight_grams: 50 },
        job_details: { desired_strength: "standard", infill_percentage: 20, estimated_print_time_hours: 2, support_material_grams: 5, copy_quantity: 1 },
        business: { electricity_rate: 0.1, labor_hours: 1, labor_rate: 15, target_profit_margin: 50 },
      },
    }} onSubmit={onSubmit} onCancel={jest.fn()} />);
    fireEvent.change(screen.getByLabelText(/configuration name/i), { target: { value: "New name" } });
    fireEvent.submit(container.querySelector("form"));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ config_name: "New name" })));
  });
});
