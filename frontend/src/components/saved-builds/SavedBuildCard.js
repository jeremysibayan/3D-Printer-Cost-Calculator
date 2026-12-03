import React from "react";
import { Button } from "../ui/button";

// Ensure time converts correctly to the user's timezone
function formatLastUsedDate(value) {
    if (!value) {
        return "Never";
    }

    const hasTimezone = /(?:Z|[+-]\d{2})$/.test(value);
    const timestamp = hasTimezone ? value : `${value}Z`;

    return new Date(timestamp).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

// function SavedBuildCard({build, onEdit, onDelete, onLoad})
// {
//     // Format build cost for display
//     const formattedCost = 
//         build.build_cost === null ||
//         build.build_cost === undefined
//             ? "N/A"
//             : `$${Number(build.build_cost).toFixed(2)}`;
    
//     // Format date if backend returns one
//     const formattedDate = formatLastUsedDate(build.date_last_used);
    
//         return (
//             <article className="saved-build-card">
//                 <div className="saved-build-card-header">
//                     <h3>{build.config_name}</h3>
//                     <span>Build #{build.id}</span>
//                 </div>

    
//                 <div className="saved-build-details">
//                     <p>
//                         <strong>Printer ID:</strong> {build.printer_id}
//                     </p>

//                     <p>
//                         <strong>Layer height:</strong>{" "}
//                         {build.layer_height}
//                     </p>

//                     <p>
//                         <strong>Infill:</strong>{" "}
//                         {build.infill_percentage}%
//                     </p>
                    
//                     <p>
//                         <strong>Print speed:</strong>{" "}
//                         {build.print_speed}
//                     </p>

//                     <p>
//                         <strong>Build cost:</strong> {formattedCost}
//                     </p>

//                     <p>
//                         <strong>Times built:</strong>{" "}
//                         {build.number_of_times_built}
//                     </p>

//                     <p>
//                         <strong>Last used:</strong>{formattedDate}
//                     </p>
//                 </div>

//                 <div className="saved-build-actions">
//                     <button onClick={() => onEdit(build)}>
//                         Edit
//                     </button>

//                     <button onClick={() => onLoad(build.id)}>
//                         Load
//                     </button>

//                     <button
//                         className="danger-button"
//                         onClick={() => onDelete(build.id)}
//                     >
//                         Delete
//                     </button>
//                 </div>
//         </article>
//     );
// }

function SavedBuildCard({ build, onLoad, onEdit, onDelete}) {
    const config = build.configuration;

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

            <details>
                <summary>View configurations</summary>

                <h4>Printer</h4>
                <p>Model: {config.model_name}</p>
                <p>
                    Power Consumption: {config.printer.power_consumption_watts}W
                </p>
                <p>
                    Number of Printers: {config.printer.number_of_printers}
                </p>
                <p>Overhead Rate: {config.printer.overhead_rate}%</p>
                
                <h4>Material</h4>
                <p>Material Type: {config.material.material_type}</p>
                <p>
                    Cost per kg: ${config.material.cost_per_gram_or_ml}/kg
                </p>
                <p>
                    Estimated Weight: {config.material.estimated_weight_grams}g
                </p>

                <h4>Job Details</h4>
                <p>
                    Desired Strength: {config.job_details.desired_strength}
                </p>
                <p>
                    Infill Percentage: {config.job_details.infill_percentage}%
                </p>
                <p>
                    Estimated Print time:{" "}
                    {config.job_details.estimated_print_time_hours}hrs
                </p>
                <p>
                    Weight of Supports: {config.job_details.support_material_grams}g
                </p>
                <p>
                    Number of Copies: {config.job_details.copy_quantity}
                </p>

                <h4>Business</h4>
                <p>
                    Rate of Electricity: $
                    {config.business.electricity_rate}/kWh
                </p>
                <p>
                    Hours of Labor Required: ${config.business.labor_hours}
                </p>
                <p>
                    Labor Rate: ${config.business.labor_rate}
                </p>
                <p>
                    Target Profit Margin:{" "}
                    {config.business.target_profit_margin}%
                </p>

                <p className="calculated-cost">    
                    <span className="calculated-cost-label"> Calculated cost:</span>{" "}                                    
                    {build.build_cost === null
                        ? "Not calculated | Load this build, fill any required fields, then calculate the total cost."
                        : `$${Number(build.build_cost).toFixed(2)}`}
                </p>
            </details>

            <div className="saved-build-actions">
                <Button onClick={() => onEdit(build)}>
                    Edit
                </Button>
                <Button onClick={() => onDelete(build.id)}>
                    Delete
                </Button>
            </div>
        </article>
    );
}

export default SavedBuildCard