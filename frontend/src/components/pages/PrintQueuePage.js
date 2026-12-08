"use client";

import React, { useEffect, useRef, useState } from "react";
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

const POLL_INTERVAL_MS = 5000;
const TICK_INTERVAL_MS = 1000;
const HOURS_PER_TICK = TICK_INTERVAL_MS / 1000 / 3600;

function toNumberOrNull(val) {
	if (val === null || val === undefined || val === "") return null;
	const n = Number(val);
	return Number.isNaN(n) ? null : n;
}

function formatRemainingHours(hours) {
	const n = toNumberOrNull(hours);
	if (n === null) return "Not available";
	if (n <= 0) return "0.00 hrs";
	return `${n.toFixed(2)} hrs`;
}

function computeProgress(remaining, totalHours, fallback) {
	const rem = toNumberOrNull(remaining);
	const tot = toNumberOrNull(totalHours);
	if (rem !== null && tot !== null && tot > 0) {
		if (rem <= 0) return 100;
		return Math.max(0, Math.min(100, Math.round((1 - rem / tot) * 100)));
	}
	return Math.max(0, Math.min(100, Number(fallback) || 0));
}

function PrintQueuePage() {
	const { user } = useAuth();
	const isVendor = user?.role === "vendor";

	const [queueItems, setQueueItems] = useState([]);
	const [editValues, setEditValues] = useState({});
	const [liveTimers, setLiveTimers] = useState({}); // { [id]: { remaining: number | null, total: number | null, status: string } }
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(null);
	const [error, setError] = useState("");
	const [successMessage, setSuccessMessage] = useState("");

	const savingRef = useRef(saving);
	const dirtyIdsRef = useRef(new Set());

	useEffect(() => {
		savingRef.current = saving;
	}, [saving]);

	const syncFromServerData = (queueData, { overwriteEdits = false } = {}) => {
		setQueueItems(queueData);

		setEditValues((prevEdits) => {
			const nextEdits = { ...prevEdits };
			queueData.forEach((item) => {
				const isDirty = dirtyIdsRef.current.has(item.id);
				const isSaving = savingRef.current === item.id;
				if (overwriteEdits || (!nextEdits[item.id] && !isDirty && !isSaving)) {
					nextEdits[item.id] = {
						queue_status: item.queue_status,
						progress_percentage: item.progress_percentage ?? 0,
						time_remaining: item.time_remaining ?? "",
						priority: item.priority ?? 0,
					};
				}
			});
			return nextEdits;
		});

		setLiveTimers((prevTimers) => {
			const nextTimers = { ...prevTimers };
			queueData.forEach((item) => {
				const serverRem = toNumberOrNull(item.time_remaining);
				const serverTot =
					toNumberOrNull(item.total_hours) ??
					(serverRem !== null && serverRem > 0 ? serverRem : null);

				// Keep active local countdown if still Printing and server hasn't moved forward/completed
				const existing = nextTimers[item.id];
				if (
					!overwriteEdits &&
					existing &&
					item.queue_status === "Printing" &&
					existing.status === "Printing" &&
					existing.remaining !== null &&
					serverRem !== null &&
					Math.abs(existing.remaining - serverRem) < 0.02
				) {
					nextTimers[item.id] = {
						...existing,
						total: serverTot ?? existing.total,
						status: item.queue_status,
					};
				} else {
					nextTimers[item.id] = {
						remaining: serverRem,
						total: serverTot,
						status: item.queue_status,
					};
				}
			});
			return nextTimers;
		});
	};

	useEffect(() => {
		let isMounted = true;

		const fetchQueue = async (isInitial = false) => {
			try {
				const data = await getPrintQueue();
				if (!isMounted || !Array.isArray(data)) return;
				syncFromServerData(data, { overwriteEdits: isInitial });
				setError("");
			} catch (err) {
				if (isMounted) {
					setError(
						err.response?.data?.detail ||
							"Unable to load the print queue."
					);
				}
			} finally {
				if (isMounted && isInitial) {
					setLoading(false);
				}
			}
		};

		fetchQueue(true);

		const pollId = window.setInterval(() => {
			fetchQueue(false);
		}, POLL_INTERVAL_MS);

		const tickId = window.setInterval(() => {
			setLiveTimers((prev) => {
				let changed = false;
				const updated = { ...prev };

				Object.keys(updated).forEach((id) => {
					const entry = updated[id];
					if (
						entry &&
						entry.status === "Printing" &&
						entry.remaining !== null &&
						entry.remaining > 0
					) {
						const nextRem = Math.max(
							0,
							Number((entry.remaining - HOURS_PER_TICK).toFixed(6))
						);
						updated[id] = {
							...entry,
							remaining: nextRem,
							status: nextRem <= 0 ? "Done" : "Printing",
						};
						changed = true;
					}
				});

				return changed ? updated : prev;
			});
		}, TICK_INTERVAL_MS);

		return () => {
			isMounted = false;
			window.clearInterval(pollId);
			window.clearInterval(tickId);
		};
	}, []);

	const handleEditChange = (itemId, field, value) => {
		dirtyIdsRef.current.add(itemId);
		setEditValues((currentValues) => ({
			...currentValues,
			[itemId]: {
				...(currentValues[itemId] || {}),
				[field]: value,
			},
		}));
	};

	const handleSaveChanges = async (itemId) => {
		const values = editValues[itemId];
		if (!values) return;

		setSaving(itemId);
		setError("");
		setSuccessMessage("");

		const parsedRemaining = toNumberOrNull(values.time_remaining);
		const existingTimer = liveTimers[itemId];
		const computedTotal =
			parsedRemaining !== null && parsedRemaining > 0
				? Math.max(parsedRemaining, toNumberOrNull(existingTimer?.total) || 0)
				: existingTimer?.total ?? null;

		const derivedProgress =
			parsedRemaining !== null
				? computeProgress(
						parsedRemaining,
						computedTotal,
						values.progress_percentage
					)
				: Number(values.progress_percentage);

		try {
			const updatedItem = await updateQueuedPrint(
				{
					queue_status: values.queue_status,
					progress_percentage: derivedProgress,
					time_remaining: parsedRemaining,
					total_hours: computedTotal,
					priority: Number(values.priority),
				},
				itemId
			);

			dirtyIdsRef.current.delete(itemId);

			setQueueItems((currentItems) =>
				currentItems.map((item) =>
					item.id === itemId ? updatedItem : item
				)
			);

			setEditValues((currentValues) => ({
				...currentValues,
				[itemId]: {
					queue_status: updatedItem.queue_status,
					progress_percentage: updatedItem.progress_percentage ?? 0,
					time_remaining: updatedItem.time_remaining ?? "",
					priority: updatedItem.priority ?? 0,
				},
			}));

			const serverRem = toNumberOrNull(updatedItem.time_remaining);
			setLiveTimers((prev) => ({
				...prev,
				[itemId]: {
					remaining: serverRem,
					total:
						toNumberOrNull(updatedItem.total_hours) ??
						computedTotal,
					status: updatedItem.queue_status,
				},
			}));

			toast.success("Print queue updated successfully");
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

		if (!confirmDelete) return;

		setSaving(itemId);
		setError("");
		setSuccessMessage("");

		try {
			await deleteQueuedPrint(itemId);

			dirtyIdsRef.current.delete(itemId);
			setQueueItems((currentItems) =>
				currentItems.filter((item) => item.id !== itemId)
			);
			setLiveTimers((prev) => {
				const copy = { ...prev };
				delete copy[itemId];
				return copy;
			});

			toast.success("Item removed from the queue");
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
						<p className="print-queue-eyebrow"></p>

						<h1>Print Queue</h1>

						<p>View and manage your queued prints.</p>
					</div>

					<span className="queue-count">
						{queueItems.length}{" "}
						{queueItems.length === 1 ? "print" : "prints"}
					</span>
				</div>

				{error && (
					<p className="queue-message queue-error" role="alert">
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
							Requests added to the queue will appear here.
						</p>
					</div>
				) : (
					<div className="queue-list">
						{queueItems.map((item) => {
							const timer = liveTimers[item.id];
							const currentStatus =
								timer?.status ?? item.queue_status;
							const currentRemaining =
								timer?.remaining !== undefined
									? timer.remaining
									: item.time_remaining;
							const currentTotal =
								timer?.total ?? item.total_hours;

							const progress = computeProgress(
								currentRemaining,
								currentTotal,
								item.progress_percentage
							);

							const values = editValues[item.id] || {
								queue_status: item.queue_status,
								progress_percentage:
									item.progress_percentage ?? 0,
								time_remaining: item.time_remaining ?? "",
								priority: item.priority ?? 0,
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
												#{item.commission_request_id}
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
											<span>Progress</span>

											<strong>{progress}%</strong>
										</div>

										<div>
											<span>Priority</span>

											<strong>{item.priority}</strong>
										</div>

										<div>
											<span>Time Remaining</span>

											<strong>
												{formatRemainingHours(
													currentRemaining
												)}
											</strong>
										</div>
									</div>

									<div className="queue-progress">
										<div className="queue-progress-label">
											<span>Print Progress</span>

											<strong>{progress}%</strong>
										</div>

										<div
											className="queue-progress-track"
											role="progressbar"
											aria-valuenow={progress}
											aria-valuemin="0"
											aria-valuemax="100"
											aria-label={`Progress for request ${item.commission_request_id}`}
										>
											<span
												className="queue-progress-fill"
												style={{ width: `${progress}%` }}
											></span>
										</div>
									</div>

									<div className="queue-actions">
										<Label>Status</Label>

										{isVendor ? (
											<select
												value={values.queue_status}
												disabled={saving === item.id}
												onChange={(event) =>
													handleEditChange(
														item.id,
														"queue_status",
														event.target.value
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
											<strong>{currentStatus}</strong>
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
														toNumberOrNull(
															values.time_remaining
														) !== null
															? computeProgress(
																	values.time_remaining,
																	currentTotal,
																	values.progress_percentage
																)
															: values.progress_percentage
													}
													readOnly={
														toNumberOrNull(
															values.time_remaining
														) !== null
													}
													disabled={saving === item.id}
													onChange={(event) =>
														handleEditChange(
															item.id,
															"progress_percentage",
															event.target.value
														)
													}
												/>

												<Label>
													Time Remaining (hours)
												</Label>

												<Input
													type="number"
													min="0"
													step="0.1"
													value={values.time_remaining}
													disabled={saving === item.id}
													placeholder="Hours"
													onChange={(event) =>
														handleEditChange(
															item.id,
															"time_remaining",
															event.target.value
														)
													}
												/>

												<Label>Priority</Label>

												<Input
													type="number"
													min="0"
													value={values.priority}
													disabled={saving === item.id}
													onChange={(event) =>
														handleEditChange(
															item.id,
															"priority",
															event.target.value
														)
													}
												/>

												<Button
													type="button"
													disabled={saving === item.id}
													onClick={() =>
														handleSaveChanges(
															item.id
														)
													}
												>
													{saving === item.id
														? "Saving..."
														: "Save Changes"}
												</Button>

												<Button
													type="button"
													variant="delete_button"
													disabled={saving === item.id}
													onClick={() =>
														handleDelete(item.id)
													}
												>
													{saving === item.id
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