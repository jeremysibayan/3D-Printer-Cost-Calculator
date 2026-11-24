import React, { useState } from "react";
import { customerRequestProduct } from "../api/shopApi";

function CommissionModal({ isOpen, onClose, vendorId, itemTitle }) {
    const [formData, setFormData] = useState({
        description: "",
        material: "PLA",
        quantity: 1,
        budget: "",
        deliveryDays: 7,
    });
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [error, setError] = useState("");

    if (!isOpen) {
        return null;
    }

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitting(true);
        setError("");

        try {
            await customerRequestProduct(vendorId || 1, {
                ...formData,
                quantity: Number(formData.quantity),
                budget: Number(formData.budget),
                deliveryDays: Number(formData.deliveryDays),
            });
            setSuccessMessage("Commission request sent successfully!");
            setTimeout(() => {
                setSuccessMessage("");
                setFormData({
                    description: "",
                    material: "PLA",
                    quantity: 1,
                    budget: "",
                    deliveryDays: 7,
                });
                onClose();
            }, 1500);
        } catch (requestError) {
            setError(
                requestError.response?.data?.detail ||
                    "Failed to send request. Please check your inputs and try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div
            className="commission-modal-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="commission-modal-title"
        >
            <div className="commission-modal">
                <div className="commission-modal-header">
                    <h2 id="commission-modal-title">
                        Request Custom Commission
                    </h2>
                    <button
                        type="button"
                        className="commission-modal-close"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ✕
                    </button>
                </div>

                {itemTitle && (
                    <p className="commission-modal-subtitle">
                        Inquiring about listing: <strong>{itemTitle}</strong>
                    </p>
                )}

                {successMessage ? (
                    <div className="commission-success" role="status">
                        {successMessage}
                    </div>
                ) : (
                    <form
                        className="commission-modal-form"
                        onSubmit={handleSubmit}
                    >
                        {error && (
                            <p className="form-error" role="alert">
                                {error}
                            </p>
                        )}

                        <label>
                            Project Description &amp; Requirements
                            <textarea
                                name="description"
                                rows="3"
                                required
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe your model specifications, dimensions, or special instructions..."
                            />
                        </label>

                        <div className="commission-modal-row">
                            <label>
                                Preferred Material
                                <select
                                    name="material"
                                    value={formData.material}
                                    onChange={handleChange}
                                >
                                    <option value="PLA">PLA</option>
                                    <option value="ABS">ABS</option>
                                    <option value="PETG">PETG</option>
                                    <option value="TPU">TPU</option>
                                    <option value="Resin">Resin</option>
                                    <option value="Nylon">Nylon</option>
                                    <option value="Carbon Fiber">
                                        Carbon Fiber
                                    </option>
                                </select>
                            </label>

                            <label>
                                Quantity
                                <input
                                    type="number"
                                    name="quantity"
                                    min="1"
                                    required
                                    value={formData.quantity}
                                    onChange={handleChange}
                                />
                            </label>
                        </div>

                        <div className="commission-modal-row">
                            <label>
                                Target Budget ($)
                                <input
                                    type="number"
                                    name="budget"
                                    min="1"
                                    placeholder="e.g. 50"
                                    required
                                    value={formData.budget}
                                    onChange={handleChange}
                                />
                            </label>

                            <label>
                                Target Delivery (Days)
                                <input
                                    type="number"
                                    name="deliveryDays"
                                    min="1"
                                    required
                                    value={formData.deliveryDays}
                                    onChange={handleChange}
                                />
                            </label>
                        </div>

                        <div className="commission-modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button type="submit" disabled={submitting}>
                                {submitting ? "Sending..." : "Submit Request"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default CommissionModal;