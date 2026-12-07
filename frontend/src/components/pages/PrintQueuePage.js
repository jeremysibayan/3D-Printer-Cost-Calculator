"use client";

import React, { useEffect, useState } from "react";
import {
    deleteQueuedPrint,
    getPrintQueue,
    updateQueuedPrint,
} from "../../api/printQueueApi";

import "./PrintQueuePage.css";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";

function PrintQueuePage() {
    const { user } = useAuth();

    const isVendor = user?.role === "vendor";

    const [queueItems, setQueueItems] = useState([]);
    const [editValues, setEditValues] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(null);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadQueueItems = async () => {
            try {
                const queueData = await getPrintQueue();

                if (!isMounted) {
                    return;
                }

                setQueueItems(queueData);

                const startingValues = {};

                queueData.forEach((item) => {
                    startingValues[item.id] = {
                        queue_status: item.queue_status,
                        progress_percentage:
                            item.progress_percentage ?? 0,
                        time_remaining:
                            item.time_remaining ?? "",
                        priority: item.priority ?? 0,
                    };
                });

                setEditValues(startingValues);
                setError("");
            } catch (err) {
                if (isMounted) {
                    setError(
                        err.response?.data?.detail ||
                            "Unable to load the print queue."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadQueueItems();

        const pollingInterval = window.setInterval(() => {
            loadQueueItems();
        }, 5000);

        return () => {
            isMounted = false;
            window.clearInterval(pollingInterval);
        };
    }, []);

    const handleEditChange = (
        itemId,
        field,
        value
    ) => {
        setEditValues((currentValues) => ({
            ...currentValues,
            [itemId]: {
                ...currentValues[itemId],
                [field]: value,
            },
        }));
    };

    const handleSaveChanges = async (itemId) => {
        const values = editValues[itemId];

        setSaving(itemId);
        setError("");
        setSuccessMessage("");

        try {
            const updatedItem = await updateQueuedPrint(
                {
                    queue_status: values.queue_status,
                    progress_percentage: Number(
                        values.progress_percentage
                    ),
                    time_remaining:
                        values.time_remaining === ""
                            ? null
                            : Number(values.time_remaining),
                    priority: Number(values.priority),
                },
                itemId
            );

            setQueueItems((currentItems) =>
                currentItems.map((item) =>
                    item.id === itemId
                        ? updatedItem
                        : item
                )
            );

            toast.success("Print queue updated successfully")
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                    "Unable to update the print queue."
            );
        } finally {
            setSaving(null);
        }
    };

    const handleDelete = async (itemId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this item from the queue?"
        );

        if (!confirmDelete) {
            return;
        }

        setSaving(itemId);
        setError("");
        setSuccessMessage("");

        try {
            await deleteQueuedPrint(itemId);

            setQueueItems((currentItems) =>
                currentItems.filter(
                    (item) => item.id !== itemId
                )
            );

            toast.success("Item removed from the queue")
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                    "Unable to delete item from the queue."
            );
        } finally {
            setSaving(null);
        }
    };

    if (loading) {
        return (
            <section className="print-queue-page">
                <div className="print-queue-card">
                    <p>Loading print queue...</p>
                </div>
            </section>
        );
    }

    return (
        <main className="print-queue-page">
            <div className="print-queue-card">
                <div className="print-queue-header">
                    <div>
                        <p className="print-queue-eyebrow">
                        </p>

                        <h1>Print Queue</h1>

                        <p>
                            View and manage your queued prints.
                        </p>
                    </div>

                    <span className="queue-count">
                        {queueItems.length}{" "}
                        {queueItems.length === 1
                            ? "print"
                            : "prints"}
                    </span>
                </div>

                {error && (
                    <p
                        className="queue-message queue-error"
                        role="alert"
                    >
                        {error}
                    </p>
                )}

                {successMessage && (
                    <p
                        className="queue-message queue-success"
                        role="status"
                    >
                        {successMessage}
                    </p>
                )}

                {queueItems.length === 0 ? (
                    <div className="empty-queue">
                        <h2>Your print queue is empty</h2>

                        <p>
                            Requests added to the queue will
                            appear here.
                        </p>
                    </div>
                ) : (
                    <div className="queue-list">
                        {queueItems.map((item) => {
                            const progress = Math.max(
                                0,
                                Math.min(
                                    100,
                                    Number(
                                        item.progress_percentage
                                    ) || 0
                                )
                            );

                            const values =
                                editValues[item.id] || {
                                    queue_status:
                                        item.queue_status,
                                    progress_percentage:
                                        item.progress_percentage ??
                                        0,
                                    time_remaining:
                                        item.time_remaining ?? "",
                                    priority:
                                        item.priority ?? 0,
                                };

                            return (
                                <article
                                    className="queue-item"
                                    key={item.id}
                                >
                                    <div className="queue-item-main">
                                        <div>
                                            <p className="queue-item-label">
                                                Request ID
                                            </p>

                                            <h2>
                                                #
                                                {
                                                    item.commission_request_id
                                                }
                                            </h2>

                                            <p>
                                                Listing:{" "}
                                                {item.listing_name ||
                                                    "Not available"}
                                            </p>

                                            <p>
                                                Client:{" "}
                                                {item.client_name ||
                                                    "Not available"}
                                            </p>

                                            <p>
                                                Vendor:{" "}
                                                {item.shop_name ||
                                                    "Not available"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="queue-details">
                                        <div>
                                            <span>
                                                Progress
                                            </span>

                                            <strong>
                                                {progress}%
                                            </strong>
                                        </div>

                                        <div>
                                            <span>
                                                Priority
                                            </span>

                                            <strong>
                                                {item.priority}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>
                                                Time Remaining
                                            </span>

                                            <strong>
                                                {item.time_remaining ??
                                                    "Not available"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="queue-progress">
                                        <div className="queue-progress-label">
                                            <span>
                                                Print Progress
                                            </span>

                                            <strong>
                                                {progress}%
                                            </strong>
                                        </div>

                                        <div
                                            className="queue-progress-track"
                                            role="progressbar"
                                            aria-valuenow={
                                                progress
                                            }
                                            aria-valuemin="0"
                                            aria-valuemax="100"
                                            aria-label={`Progress for request ${item.commission_request_id}`}
                                        >
                                            <span
                                                className="queue-progress-fill"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
                                            ></span>
                                        </div>
                                    </div>

                                    <div className="queue-actions">
                                        <Label>Status</Label>

                                        {isVendor ? (
                                            <select
                                                value={
                                                    values.queue_status
                                                }
                                                disabled={
                                                    saving ===
                                                    item.id
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    handleEditChange(
                                                        item.id,
                                                        "queue_status",
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                            >
                                                <option value="Queued">
                                                    Queued
                                                </option>

                                                <option value="Printing">
                                                    Printing
                                                </option>

                                                <option value="Done">
                                                    Done
                                                </option>

                                                <option value="Failed">
                                                    Failed
                                                </option>
                                            </select>
                                        ) : (
                                            <strong>
                                                {
                                                    item.queue_status
                                                }
                                            </strong>
                                        )}

                                        {isVendor && (
                                            <>
                                                <Label>
                                                    Progress Percentage
                                                </Label>

                                                <Input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={
                                                        values.progress_percentage
                                                    }
                                                    disabled={
                                                        saving ===
                                                        item.id
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        handleEditChange(
                                                            item.id,
                                                            "progress_percentage",
                                                            event
                                                                .target
                                                                .value
                                                        )
                                                    }
                                                />

                                                <Label>
                                                    Time Remaining
                                                    (hours)
                                                </Label>

                                                <Input
                                                    type="number"
                                                    min="0"
                                                    step="0.1"
                                                    value={
                                                        values.time_remaining
                                                    }
                                                    disabled={
                                                        saving ===
                                                        item.id
                                                    }
                                                    placeholder="Hours"
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        handleEditChange(
                                                            item.id,
                                                            "time_remaining",
                                                            event
                                                                .target
                                                                .value
                                                        )
                                                    }
                                                />

                                                <Label>
                                                    Priority
                                                </Label>

                                                <Input
                                                    type="number"
                                                    min="0"
                                                    value={
                                                        values.priority
                                                    }
                                                    disabled={
                                                        saving ===
                                                        item.id
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        handleEditChange(
                                                            item.id,
                                                            "priority",
                                                            event
                                                                .target
                                                                .value
                                                        )
                                                    }
                                                />

                                                <Button
                                                    type="button"
                                                    disabled={
                                                        saving ===
                                                        item.id
                                                    }
                                                    onClick={() =>
                                                        handleSaveChanges(
                                                            item.id
                                                        )
                                                    }
                                                >
                                                    {saving ===
                                                    item.id
                                                        ? "Saving..."
                                                        : "Save Changes"}
                                                </Button>

                                               <Button
                                                    type="button"
                                                    variant="delete_button"
                                                    disabled={
                                                        saving ===
                                                        item.id
                                                    }
                                                    onClick={() =>
                                                        handleDelete(
                                                            item.id
                                                        )
                                                    }
                                                >
                                                    {saving ===
                                                    item.id
                                                        ? "Saving..."
                                                        : "Remove"}
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}

export default PrintQueuePage;