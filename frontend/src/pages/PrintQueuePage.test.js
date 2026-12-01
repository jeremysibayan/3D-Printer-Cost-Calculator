import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import PrintQueuePage from "./PrintQueuePage";
import {
  deleteQueuedPrint,
  getPrintQueue,
  updateQueuedPrint,
} from "../api/printQueueApi";

jest.mock("../api/printQueueApi", () => ({
  getPrintQueue: jest.fn(),
  updateQueuedPrint: jest.fn(),
  deleteQueuedPrint: jest.fn(),
}));

describe("PrintQueuePage", () => {
  const queueItem = {
    id: 1,
    job_id: 42,
    queue_status: "Queued",
    progress_percentage: 25,
    time_remaining: 2.5,
    priority: 1,
    created_at: "2026-11-25T12:00:00",
  };

  beforeEach(() => {
    jest.clearAllMocks();
    getPrintQueue.mockResolvedValue([queueItem]);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("loads and displays print queue items", async () => {
    render(<PrintQueuePage />);

    expect(
      await screen.findByRole("heading", {
        name: /print queue/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "#42" })
    ).toBeInTheDocument();

    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  test("updates a print's status", async () => {
    const updatedItem = {
      ...queueItem,
      queue_status: "Printing",
    };

    updateQueuedPrint.mockResolvedValue(updatedItem);

    render(<PrintQueuePage />);

    await screen.findByRole("heading", {
      name: "#42",
    });

    fireEvent.change(screen.getByLabelText(/status/i), {
      target: { value: "Printing" },
    });

    await waitFor(() => {
      expect(updateQueuedPrint).toHaveBeenCalledWith(
        { queue_status: "Printing" },
        1
      );
    });

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent(
      "Print status updated successfully."
    );
  });

  test("deletes a print from the queue", async () => {
    deleteQueuedPrint.mockResolvedValue({
      success: true,
    });

    jest.spyOn(window, "confirm").mockReturnValue(true);

    render(<PrintQueuePage />);

    await screen.findByRole("heading", {
      name: "#42",
    });

    fireEvent.click(
      screen.getByRole("button", { name: /remove/i })
    );

    await waitFor(() => {
      expect(deleteQueuedPrint).toHaveBeenCalledWith(1);
    });

    expect(
      await screen.findByRole("status")
    ).toHaveTextContent(
      "Item removed from the queue."
    );

    expect(
      screen.queryByRole("heading", { name: "#42" })
    ).not.toBeInTheDocument();
  });

  test("displays an empty message when the queue has no items", async () => {
    getPrintQueue.mockResolvedValueOnce([]);

    render(<PrintQueuePage />);

    expect(
      await screen.findByRole("heading", {
        name: /your print queue is empty/i,
      })
    ).toBeInTheDocument();
  });
});