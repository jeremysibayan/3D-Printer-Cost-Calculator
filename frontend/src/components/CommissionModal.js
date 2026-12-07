"use client";
import React, { useEffect, useState } from "react";
import { customerRequestProduct } from "../api/shopApi";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { sendMessage } from "../api/messageApi";

function formatApiError(requestError, fallbackMessage) {
    const detail = requestError?.response?.data?.detail;

    if (!detail) {
        return requestError?.message || fallbackMessage;
    }

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        return detail
            .map((err) => {
                if (typeof err === "string") return err;
                const field = Array.isArray(err?.loc)
                    ? err.loc.filter((part) => part !== "body").join(".")
                    : "";
                return field
                    ? `${field}: ${err?.msg}`
                    : err?.msg || JSON.stringify(err);
            })
            .join(" | ");
    }

    if (typeof detail === "object") {
        return detail.msg || JSON.stringify(detail);
    }

    return fallbackMessage;
}

function CommissionModal({ isOpen, onClose, selectedItem }) {
    const [formData, setFormData] = useState({
        item_name: "",
        description: "",
        material_type: "PLA",
        budget: "",
        delivery_days: 7,
    });
    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (isOpen) {
            setFormData({
                item_name: selectedItem?.title || "",
                description: "",
                material_type:
                    selectedItem?.material_type ||
                    selectedItem?.material ||
                    "PLA",
                budget:
                    selectedItem?.base_price ?? selectedItem?.price ?? "",
                delivery_days:
                    selectedItem?.estimated_delivery_days ?? 7,
            });
            setError("");
            setSuccessMessage("");
        }
    }, [isOpen, selectedItem]);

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

        if (!selectedItem?.id) {
            setError("The selected listing could not be identified.");
            setSubmitting(false);
            return;
        }

        try {
            const createdRequest = await customerRequestProduct(
                selectedItem.id, 
            {
                item_name: formData.item_name,
                description: formData.description,
                material_type: formData.material_type,
                budget: Number(formData.budget),
                delivery_days: Number(formData.delivery_days),
            }
        );

        const vendorId =
            createdRequest.vendor_id || selectedItem.vendor_id;

        if (!vendorId) {
            throw new Error(
                "The vendor for this listing could not be identified."
            );
        }

        await sendMessage({
            recipient_id: vendorId,

            message_text: [
                `Commission request: ${formData.item_name}`,
                `Description: ${formData.description}`,
                `Material: ${formData.material_type}`,
                `Target budget: ${formData.budget}`,
                `Target delivery: ${formData.delivery_days}`,
            ].join("\n"),

            listing_id: selectedItem.id,
            commission_request_id: createdRequest.id,
        }
    );

        setSuccessMessage(
            "Commission request sent sucessfully!"
        )

        setTimeout(() => {
            setSuccessMessage("");
            onClose();
        }, 1500);
    } catch (requestError) {
        setError(
            formatApiError(
                requestError,
                "Failed to send request. Please try again."
            )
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
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ✕
                    </Button>
                </div>

                {selectedItem?.title && (
                    <p className="commission-modal-subtitle">
                        Inquiring about listing:{" "}
                        <strong>{selectedItem.title}</strong>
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

                        <Label>
                            Item / Project Name
                            <Input
                                type="text"
                                name="item_name"
                                required
                                value={formData.item_name}
                                onChange={handleChange}
                                placeholder="e.g. Custom Benchy Print"
                            />
                        </Label>

                        <Label>
                            Project Description &amp; Requirements
                            <textarea
                                name="description"
                                rows="3"
                                required
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Describe dimensions, color, infill, or special instructions..."
                            />
                        </Label>

                        <Label>
                            Preferred Material
                            <select
                                name="material_type"
                                value={formData.material_type}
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
                        </Label>

                        <div className="commission-modal-row">
                            <Label>
                                Target Budget ($)
                                <Input
                                    type="number"
                                    name="budget"
                                    min="1"
                                    step="any"
                                    placeholder="e.g. 25"
                                    required
                                    value={formData.budget}
                                    onChange={handleChange}
                                />
                            </Label>

                            <Label>
                                Target Delivery (Days)
                                <Input
                                    type="number"
                                    name="delivery_days"
                                    min="1"
                                    step="1"
                                    required
                                    value={formData.delivery_days}
                                    onChange={handleChange}
                                />
                            </Label>
                        </div>

                        <div className="commission-modal-actions">
                            <Button
                                type="button"
                                variant="outline"                              
                                onClick={onClose}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? "Sending..." : "Submit Request"}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

export default CommissionModal;