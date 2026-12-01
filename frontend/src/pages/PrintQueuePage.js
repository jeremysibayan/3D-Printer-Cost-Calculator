import React, { useEffect, useState } from "react";
import {
  deleteQueuedPrint,
  getPrintQueue,
  updateQueuedPrint,
} from "../api/printQueueApi";
import "./PrintQueuePage.css";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";

function PrintQueuePage() {
  const [queueItems, setQueueItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const loadQueueItems = async () => {
      try {
        const queueData = await getPrintQueue();
        setQueueItems(queueData);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Unable to load the print queue."
        );
      } finally {
        setLoading(false);
      }
    };

    loadQueueItems();
  }, []);

  const handleStatusChange = async (itemId, newStatus) => {
    setSaving(itemId);
    setError("");
    setSuccessMessage("");

    try {
      const updatedItem = await updateQueuedPrint(
        { queue_status: newStatus },
        itemId
      );

      setQueueItems((currentItems) =>
        currentItems.map((item) =>
          item.id === itemId ? updatedItem : item
        )
      );

      setSuccessMessage("Print status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update the print status."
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
        currentItems.filter((item) => item.id !== itemId)
      );

      setSuccessMessage("Item removed from the queue.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete item from the queue."
      );
    } finally {
      setSaving(null);
    }
  };

  const formatDateTime = (dateValue) => {
    if (!dateValue) {
      return "Not available";
    }

    return new Date(dateValue).toLocaleString();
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
            <p className="print-queue-eyebrow">Print Management</p>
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
          <p className="queue-message queue-success" role="status">
            {successMessage}
          </p>
        )}

        {queueItems.length === 0 ? (
          <div className="empty-queue">
            <h2>Your print queue is empty</h2>
            <p>Builds added to the queue will appear here.</p>
          </div>
        ) : (
          <div className="queue-list">
            {queueItems.map((item) => {
  const progress = Math.max(
    0,
    Math.min(100, Number(item.progress_percentage) || 0)
  );

  return (
    <article className="queue-item" key={item.id}>
      <div className="queue-item-main">
        <div>
          <p className="queue-item-label">Job ID</p>
          <h2>#{item.job_id}</h2>
        </div>

        <div>
          <p className="queue-item-label">Added</p>
          <p>{formatDateTime(item.created_at)}</p>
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
            {item.time_remaining ?? "Not available"}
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
          aria-label={`Progress for job ${item.job_id}`}
        >
          <span
            className="queue-progress-fill"
            style={{ width: `${progress}%` }}
          ></span>
        </div>
      </div>

      <div className="queue-actions">
        <Label htmlFor={`status-${item.id}`}>
          Status
        </Label>

        <select
          id={`status-${item.id}`}
          value={item.queue_status}
          disabled={saving === item.id}
          onChange={(event) =>
            handleStatusChange(
              item.id,
              event.target.value
            )
          }
        >
          <option value="Queued">Queued</option>
          <option value="Printing">Printing</option>
          <option value="Done">Done</option>
          <option value="Failed">Failed</option>
        </select>

        <Button
          type="button"
          className="queue-delete-button"
          disabled={saving === item.id}
          onClick={() => handleDelete(item.id)}
        >
          {saving === item.id ? "Saving..." : "Remove"}
        </Button>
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