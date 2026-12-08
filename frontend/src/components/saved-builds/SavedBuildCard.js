"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";

function formatLastUsedDate(value) {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Never";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function SavedBuildCard({
  build,
  onLoad,
  onEdit,
  onDelete,
}) {
  const config = build.configuration;

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <article className="saved-build-card">
      <div className="saved-build-card-header">
        <div>
          <h3>{build.config_name}</h3>

          <p>
            {build.number_of_times_built} jobs ·{" "}
            {formatLastUsedDate(build.date_last_used)}
          </p>
        </div>

        <Button onClick={() => onLoad(build.id)}>
          Load
        </Button>
      </div>

      <button
        type="button"
        className="saved-card-config-toggle"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        aria-expanded={isExpanded}
      >
        <span>
          {isExpanded ? "▾" : "▸"} View configurations
        </span>
      </button>

      <div
        className={`saved-card-details-content ${
          isExpanded ? "expanded" : ""
        }`}
      >
        <h4>Printer</h4>

            <p>
              Model: {config.printer.model_name}
            </p>

            <p>
              Power Consumption:{" "}
              {config.printer.power_consumption_watts}W
            </p>

            <p>
              Number of Printers:{" "}
              {config.printer.number_of_printers}
            </p>

            <p>
              Overhead Rate:{" "}
              {config.printer.overhead_rate}%
            </p>

            <h4>Material</h4>

            <p>
              Material Type:{" "}
              {config.material.material_type}
            </p>

            <p>
              Cost per kg: $
              {config.material.cost_per_gram_or_ml}/kg
            </p>

            <p>
              Estimated Weight:{" "}
              {config.material.estimated_weight_grams}g
            </p>

            <h4>Job Details</h4>

            <p>
              Desired Strength:{" "}
              {config.job_details.desired_strength}
            </p>

            <p>
              Infill Percentage:{" "}
              {config.job_details.infill_percentage}%
            </p>

            <p>
              Estimated Print Time:{" "}
              {config.job_details.estimated_print_time_hours}hrs
            </p>

            <p>
              Weight of Supports:{" "}
              {config.job_details.support_material_grams}g
            </p>

            <p>
              Number of Copies:{" "}
              {config.job_details.copy_quantity}
            </p>

            <h4>Business</h4>

            <p>
              Rate of Electricity: $
              {config.business.electricity_rate}/kWh
            </p>

            <p>
              Hours of Labor Required:{" "}
              {config.business.labor_hours} hrs
            </p>

            <p>
              Labor Rate: $
              {config.business.labor_rate}/hr
            </p>

            <p>
              Target Profit Margin:{" "}
              {config.business.target_profit_margin}%
            </p>

            <p className="calculated-cost">
              <span className="calculated-cost-label">
                Calculated Cost:
              </span>{" "}
              {build.build_cost === null ||
              build.build_cost === undefined
                ? "Not calculated | Load this build, fill any required fields, then calculate the total cost."
                : `$${Number(build.build_cost).toFixed(2)}`}
            </p>
      </div>

      {/* <details>
        <summary>View configurations</summary>

        <div className="saved-card-details-content">
          <div>
            <h4>Printer</h4>

            <p>
              Model: {config.printer.model_name}
            </p>

            <p>
              Power Consumption:{" "}
              {config.printer.power_consumption_watts}W
            </p>

            <p>
              Number of Printers:{" "}
              {config.printer.number_of_printers}
            </p>

            <p>
              Overhead Rate:{" "}
              {config.printer.overhead_rate}%
            </p>

            <h4>Material</h4>

            <p>
              Material Type:{" "}
              {config.material.material_type}
            </p>

            <p>
              Cost per kg: $
              {config.material.cost_per_gram_or_ml}/kg
            </p>

            <p>
              Estimated Weight:{" "}
              {config.material.estimated_weight_grams}g
            </p>

            <h4>Job Details</h4>

            <p>
              Desired Strength:{" "}
              {config.job_details.desired_strength}
            </p>

            <p>
              Infill Percentage:{" "}
              {config.job_details.infill_percentage}%
            </p>

            <p>
              Estimated Print Time:{" "}
              {config.job_details.estimated_print_time_hours}hrs
            </p>

            <p>
              Weight of Supports:{" "}
              {config.job_details.support_material_grams}g
            </p>

            <p>
              Number of Copies:{" "}
              {config.job_details.copy_quantity}
            </p>

            <h4>Business</h4>

            <p>
              Rate of Electricity: $
              {config.business.electricity_rate}/kWh
            </p>

            <p>
              Hours of Labor Required:{" "}
              {config.business.labor_hours} hrs
            </p>

            <p>
              Labor Rate: $
              {config.business.labor_rate}/hr
            </p>

            <p>
              Target Profit Margin:{" "}
              {config.business.target_profit_margin}%
            </p>

            <p className="calculated-cost">
              <span className="calculated-cost-label">
                Calculated Cost:
              </span>{" "}
              {build.build_cost === null ||
              build.build_cost === undefined
                ? "Not calculated | Load this build, fill any required fields, then calculate the total cost."
                : `$${Number(build.build_cost).toFixed(2)}`}
            </p>
          </div>
        </div>
      </details> */}

      <div className="saved-build-actions">
        <Button onClick={() => onEdit(build)}>
          Edit
        </Button>

        <Button  variant="delete_button" onClick={() => onDelete(build.id)}>
          Delete
        </Button>
      </div>
    </article>
  );
}

export default SavedBuildCard;