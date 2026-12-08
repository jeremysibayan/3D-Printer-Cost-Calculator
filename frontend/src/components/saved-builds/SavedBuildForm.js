"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

function getInitialFormState(build) {
  const configuration = build?.configuration || {};

  return {
    config_name: build?.config_name || "",

    configuration: {
      printer: {
        model_name: configuration.printer?.model_name ?? "",
        power_consumption_watts:
          configuration.printer?.power_consumption_watts ?? "",
        number_of_printers:
          configuration.printer?.number_of_printers ?? "",
        overhead_rate:
          configuration.printer?.overhead_rate ?? "",
      },

      material: {
        material_type:
          configuration.material?.material_type ?? "",
        cost_per_gram_or_ml:
          configuration.material?.cost_per_gram_or_ml ?? "",
        estimated_weight_grams:
          configuration.material?.estimated_weight_grams ?? "",
      },

      job_details: {
        desired_strength:
          configuration.job_details?.desired_strength ?? "",
        infill_percentage:
          configuration.job_details?.infill_percentage ?? "",
        estimated_print_time_hours:
          configuration.job_details?.estimated_print_time_hours ?? "",
        support_material_grams:
          configuration.job_details?.support_material_grams ?? "",
        copy_quantity:
          configuration.job_details?.copy_quantity ?? "",
      },

      business: {
        electricity_rate:
          configuration.business?.electricity_rate ?? "",
        labor_hours:
          configuration.business?.labor_hours ?? "",
        labor_rate:
          configuration.business?.labor_rate ?? "",
        target_profit_margin:
          configuration.business?.target_profit_margin ?? 50,
      },
    },

    build_cost: build?.build_cost ?? null,
  };
}

function FormSection({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section
      className={`saved-form-section ${
        isOpen ? "saved-form-section-open" : ""
      }`}
    >
      <button
        type="button"
        className="saved-form-section-header"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <span className="saved-form-section-arrow">
          {isOpen ? "-" : "+"}
        </span>
      </button>

      <div className="saved-form-section-content">
        <div>{children}</div>
      </div>
    </section>
  );
}

function SavedBuildForm({
  initialBuild = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const [form, setForm] = useState(
    getInitialFormState(initialBuild)
  );

  const [error, setError] = useState("");

  const isEditing = Boolean(initialBuild?.id);

  useEffect(() => {
    setForm(getInitialFormState(initialBuild));
    setError("");
  }, [initialBuild]);

  function handleTopLevelChange(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleConfigurationChange(section, event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      configuration: {
        ...currentForm.configuration,
        [section]: {
          ...currentForm.configuration[section],
          [name]: value,
        },
      },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.config_name.trim()) {
      setError("Please enter a configuration name.");
      return;
    }

    const configuration = {
      printer: {
        model_name:
          form.configuration.printer.model_name.trim(),
        power_consumption_watts: Number(
          form.configuration.printer.power_consumption_watts
        ),
        number_of_printers: Number(
          form.configuration.printer.number_of_printers
        ),
        overhead_rate: Number(
          form.configuration.printer.overhead_rate
        ),
      },

      material: {
        material_type:
          form.configuration.material.material_type,
        cost_per_gram_or_ml: Number(
          form.configuration.material.cost_per_gram_or_ml
        ),
        estimated_weight_grams: Number(
          form.configuration.material.estimated_weight_grams
        ),
      },

      job_details: {
        desired_strength:
          form.configuration.job_details.desired_strength,
        infill_percentage: Number(
          form.configuration.job_details.infill_percentage
        ),
        estimated_print_time_hours: Number(
          form.configuration.job_details.estimated_print_time_hours
        ),
        support_material_grams: Number(
          form.configuration.job_details.support_material_grams
        ),
        copy_quantity: Number(
          form.configuration.job_details.copy_quantity
        ),
      },

      business: {
        electricity_rate: Number(
          form.configuration.business.electricity_rate
        ),
        labor_hours: Number(
          form.configuration.business.labor_hours
        ),
        labor_rate: Number(
          form.configuration.business.labor_rate
        ),
        target_profit_margin: Number(
          form.configuration.business.target_profit_margin
        ),
      },
    };

    if (
      configuration.printer.power_consumption_watts <= 0 ||
      configuration.printer.number_of_printers <= 0 ||
      configuration.printer.overhead_rate < 0 ||
      configuration.printer.overhead_rate > 100 ||
      configuration.material.cost_per_gram_or_ml <= 0 ||
      configuration.material.estimated_weight_grams <= 0 ||
      configuration.job_details.infill_percentage < 0 ||
      configuration.job_details.infill_percentage > 100 ||
      configuration.job_details.estimated_print_time_hours <= 0 ||
      configuration.job_details.copy_quantity <= 0 ||
      configuration.business.target_profit_margin < 0 ||
      configuration.business.target_profit_margin > 100
    ) {
      setError("Please enter valid configuration values.");
      return;
    }

    try {
      await onSubmit({
        config_name: form.config_name.trim(),
        configuration,
        build_cost: form.build_cost,
      });
    } catch (submitError) {
      setError(
        submitError.response?.data?.detail ||
          "Unable to save the build."
      );
    }
  }

  function handleStrengthChange(strength, infill) {
    handleConfigurationChange("job_details", {
      target: {
        name: "desired_strength",
        value: strength,
      },
    });

    handleConfigurationChange("job_details", {
      target: {
        name: "infill_percentage",
        value: infill,
      },
    });
  }

  return (
    <form
      className="saved-build-form"
      onSubmit={handleSubmit}
    >
      <h2>
        {isEditing ? "Edit Saved Build" : "Save New Build"}
      </h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <Label>
        Configuration name
        <Input
          type="text"
          name="config_name"
          value={form.config_name}
          onChange={handleTopLevelChange}
          maxLength={100}
          required
        />
      </Label>

      <FormSection title="Printer" defaultOpen>

      <Label>
        Model name
        <Input
          type="text"
          name="model_name"
          value={form.configuration.printer.model_name}
          onChange={(event) =>
            handleConfigurationChange("printer", event)
          }
          required
        />
      </Label>

      <Label>
        <span>
          Power Consumption{" "}
          <span className="unit-label">Watts</span>
        </span>
        <Input
          type="number"
          name="power_consumption_watts"
          value={
            form.configuration.printer.power_consumption_watts
          }
          onChange={(event) =>
            handleConfigurationChange("printer", event)
          }
          min="0.01"
          step="0.01"
          required
        />
      </Label>

      <Label>
        Number of Printers
        <Input
          type="number"
          name="number_of_printers"
          value={
            form.configuration.printer.number_of_printers
          }
          onChange={(event) =>
            handleConfigurationChange("printer", event)
          }
          min="1"
          required
        />
      </Label>

      <Label>
        <span>
          Overhead Rate{" "}
          <span className="unit-label">%</span>
        </span>
        <Input
          type="number"
          name="overhead_rate"
          value={form.configuration.printer.overhead_rate}
          onChange={(event) =>
            handleConfigurationChange("printer", event)
          }
          min="0"
          max="100"
          step="0.01"
          required
        />
      </Label>

      </FormSection>

      <FormSection title="Material">

      <Label>
        Material type
        <div className="option-buttons">
          {["PLA", "PETG", "ABS", "TPU", "Resin"].map(
            (material) => (
              <Button
                type="button"
                key={material}
                className={
                  form.configuration.material.material_type ===
                  material
                    ? "selected"
                    : ""
                }
                onClick={() =>
                  handleConfigurationChange("material", {
                    target: {
                      name: "material_type",
                      value: material,
                    },
                  })
                }
              >
                {material}
              </Button>
            )
          )}
        </div>
      </Label>

      <Label>
        <span>
          Cost per kg{" "}
          <span className="unit-label">$/kg</span>
        </span>
        <Input
          type="number"
          name="cost_per_gram_or_ml"
          value={
            form.configuration.material.cost_per_gram_or_ml
          }
          onChange={(event) =>
            handleConfigurationChange("material", event)
          }
          min="0.01"
          step="0.01"
          required
        />
      </Label>

      <Label>
        <span>
          Estimated Weight{" "}
          <span className="unit-label">Grams</span>
        </span>
        <Input
          type="number"
          name="estimated_weight_grams"
          value={
            form.configuration.material.estimated_weight_grams
          }
          onChange={(event) =>
            handleConfigurationChange("material", event)
          }
          min="0.01"
          step="0.01"
          required
        />
      </Label>

      </FormSection>

      <FormSection title="Job Details">

      <Label>
        Desired Strength
        <div className="strength-options">
          <Button
            type="button"
            className={
              form.configuration.job_details.desired_strength ===
              "draft"
                ? "selected"
                : ""
            }
            onClick={() =>
              handleStrengthChange("draft", 10)
            }
          >
            Draft
          </Button>

          <Button
            type="button"
            className={
              form.configuration.job_details.desired_strength ===
              "standard"
                ? "selected"
                : ""
            }
            onClick={() =>
              handleStrengthChange("standard", 20)
            }
          >
            Standard
          </Button>

          <Button
            type="button"
            className={
              form.configuration.job_details.desired_strength ===
              "strong"
                ? "selected"
                : ""
            }
            onClick={() =>
              handleStrengthChange("strong", 40)
            }
          >
            Strong
          </Button>

          <Button
            type="button"
            className={
              form.configuration.job_details.desired_strength ===
              "structural"
                ? "selected"
                : ""
            }
            onClick={() =>
              handleStrengthChange("structural", 60)
            }
          >
            Structural
          </Button>
        </div>
      </Label>

      <Label>
        <span>
          Infill Percentage{" "}
          <span className="unit-label">%</span>
        </span>
        <Input
          type="number"
          name="infill_percentage"
          value={
            form.configuration.job_details.infill_percentage
          }
          onChange={(event) =>
            handleConfigurationChange("job_details", event)
          }
          min="0"
          max="100"
          required
        />
      </Label>

      <Label>
        <span>
          Estimated Print Time{" "}
          <span className="unit-label">hrs</span>
        </span>
        <Input
          type="number"
          name="estimated_print_time_hours"
          value={
            form.configuration.job_details
              .estimated_print_time_hours
          }
          onChange={(event) =>
            handleConfigurationChange("job_details", event)
          }
          min="0.01"
          step="0.01"
          required
        />
      </Label>

      <Label>
        <span>
          Weight of Supports{" "}
          <span className="unit-label">Grams</span>
        </span>
        <Input
          type="number"
          name="support_material_grams"
          value={
            form.configuration.job_details
              .support_material_grams
          }
          onChange={(event) =>
            handleConfigurationChange("job_details", event)
          }
          min="0"
          step="0.01"
          required
        />
      </Label>

      <Label>
        Number of Copies
        <Input
          type="number"
          name="copy_quantity"
          value={
            form.configuration.job_details.copy_quantity
          }
          onChange={(event) =>
            handleConfigurationChange("job_details", event)
          }
          min="1"
          required
        />
      </Label>

      </FormSection>

      <FormSection title="Business">

      <Label>
        <span>
          Rate of Electricity{" "}
          <span className="unit-label">$/kWh</span>
        </span>
        <Input
          type="number"
          name="electricity_rate"
          value={
            form.configuration.business.electricity_rate
          }
          onChange={(event) =>
            handleConfigurationChange("business", event)
          }
          min="0"
          step="0.01"
          required
        />
      </Label>

      <Label>
        <span>
          Hours of Labor Required{" "}
          <span className="unit-label">hrs</span>
        </span>
        <Input
          type="number"
          name="labor_hours"
          value={form.configuration.business.labor_hours}
          onChange={(event) =>
            handleConfigurationChange("business", event)
          }
          min="0"
          step="0.01"
          required
        />
      </Label>

      <Label>
        <span>
          Labor Rate{" "}
          <span className="unit-label">$/hr</span>
        </span>
        <Input
          type="number"
          name="labor_rate"
          value={form.configuration.business.labor_rate}
          onChange={(event) =>
            handleConfigurationChange("business", event)
          }
          min="0"
          step="0.01"
          required
        />
      </Label>

      <Label>
        <span>
          Target Profit Margin{" "}
          <span className="unit-label">%</span>
        </span>
        <Input
          type="number"
          name="target_profit_margin"
          value={
            form.configuration.business.target_profit_margin
          }
          onChange={(event) =>
            handleConfigurationChange("business", event)
          }
          min="0"
          max="100"
          step="0.01"
          required
        />
      </Label>

      <Label>
        Calculated build cost
        <Input
          type="number"
          value={form.build_cost ?? ""}
          readOnly
        />
      </Label>

      </FormSection>

      <div className="form-actions">
        <Button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : isEditing
              ? "Update Build"
              : "Save Build"}
        </Button>

        {onCancel && (
          <Button
            type="button"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export default SavedBuildForm;