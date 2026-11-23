import React, { useEffect, useState } from "react";

// This file deals with Saved Build parameter handling.

// Create initial form values
// If a build is supplied, values are used for editing 
function getInitialFormState(build) {
    return {
        printer_id: build?.printer_id ?? "",
        config_name: build?.config_name ?? "",
        layer_height: build?.layer_height ?? "",
        infill_percentage: build?.infill_percentage ?? "",
        print_speed: build?.print_speed ?? "",
        build_cost: build?.build_cost ?? "",
    };
}

function SavedBuildForm({
    initialBuild = null,
    onSubmit,
    onCancel,
    submitting = false,
})
{
    // Store values that are entered in the form
    const [form, setForm] = useState(getInitialFormState(initialBuild));

    // Store any validation/submission errors
    const [error, setError] = useState("");

    // Determines whether form is editing or creating
    const isEditing = initialBuild !== null;

    // Reset form whenever a different build is selected
    useEffect(() => {
        setForm(getInitialFormState(initialBuild));
        setError("");
    }, [initialBuild]);

    // Update corresponding form field when the user types
    function handleChange(event)
    {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

    // Validates and submits the form
    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        // Check the required fields before reaching the backend
        if (
            !form.printer_id ||
            !form.config_name ||
            !form.layer_height ||
            !form.infill_percentage ||
            !form.print_speed
        ) {
            setError("Please fill in all required fields/");
            return;
        }

        // Convert numeric inputs from strings to Numbers
        const buildData = {
            printer_id: Number(form.printer_id),
            config_name: form.config_name.trim(),
            layer_height: Number(form.layer_height),
            infill_percentage: Number(form.infill_percentage),
            print_speed: Number(form.print_speed),
            build_cost:
                form.build_cost === ""
                    ? null
                    : Number(form.build_cost),
        };

        // CLient-side validation
        if (
            buildData.printer_id <= 0 ||
            buildData.layer_height <= 0 ||
            buildData.print_speed <= 0 ||
            buildData.infill_percentage < 0 ||
            buildData.infill_percentage > 100
        ) {
            setError("Please enter valid build values.");
            return;
        }

        try {
            // Parent page decides whether this creates or updates
            await onSubmit(buildData);
        } catch (submitError) {
            setError(
                submitError.response?.data?.detail ||
                "Unable to save the build."
            );
        }
    }

    return (
        <form className="saved-build-form" onSubmit={handleSubmit}>
            <h2>{isEditing? "Edit Saved Build" : "Save New Build"}</h2>

            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            <label>
                Configuration name
                <input 
                    type="text"
                    name="config_name"
                    value={form.config_name}
                    onChange={handleChange}
                    maxLength={100}
                    required
                />
            </label>

            <label>
                Printer ID
                <input
                    type="number"
                    name="printer_id"
                    value={form.printer_id}
                    onChange={handleChange}
                    min="1"
                    required
                />
            </label>

            <label>
                Layer height
                <input
                    type="number"
                    name="layer_height"
                    value={form.layer_height}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                />
            </label>

            <label>
                Infill percentage
                <input
                    type="number"
                    name="infill_percentage"
                    value={form.infill_percentage}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    required
                />
            </label>

            <label>
                Print speed
                <input
                    type="number"
                    name="print_speed"
                    value={form.print_speed}
                    onChange={handleChange}
                    min="1"
                    required
                />
            </label>

            <label>
                Build cost
                <input
                    type="number"
                    name="build_cost"
                    value={form.build_cost}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                />
            </label>

            <div className="form-actions">
                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Saving..."
                        : isEditing
                            ? "Update Build"
                            : "Save Build"}
                </button>

                {isEditing && (
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={onCancel}
                        disabled={submitting}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

export default SavedBuildForm