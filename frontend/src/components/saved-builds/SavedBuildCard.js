import React from "react";

function SavedBuildCard({build, onEdit, onDelete})
{
    // Format build cost for display
    const formattedCost = 
        build.build_cost === null ||
        build.build_cost === undefined
            ? "N/A"
            : `$${Number(build.build_cost).toFixed(2)}`;
    
    // Format date if backend returns one
    const formattedDate = build.date_last_used
        ? new Date(build.date_last_used).toLocaleString()
        : "Never";
    
        return (
            <article className="saved-build-card">
                <div className="saved-build-card-header">
                    <h3>{build.config_name}</h3>
                    <span>Build #{build.id}</span>
                </div>

    
                <div className="saved-build-details">
                    <p>
                        <strong>Printer ID:</strong> {build.printer_id}
                    </p>

                    <p>
                        <strong>Layer height:</strong>{" "}
                        {build.layer_height}
                    </p>

                    <p>
                        <strong>Infill:</strong>{" "}
                        {build.infill_percentage}%
                    </p>
                    
                    <p>
                        <strong>Print speed:</strong>{" "}
                        {build.print_speed}
                    </p>

                    <p>
                        <strong>Build cost:</strong> {formattedCost}
                    </p>

                    <p>
                        <strong>Times built:</strong>{" "}
                        {build.number_of_times_built}
                    </p>

                    <p>
                        <strong>Last used:</strong>{formattedDate}
                    </p>
                </div>

                <div className="saved-build-actions">
                    <button onClick={() => onEdit(build)}>
                        Edit
                    </button>

                    <button
                        className="danger-button"
                        onClick={() => onDelete(build.id)}
                    >
                        Delete
                    </button>
                </div>
        </article>
    );
}

export default SavedBuildCard