import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import PrintQueuePage from "../../components/pages/PrintQueuePage";
import { getPrintQueue } from "../../api/printQueueApi";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../api/printQueueApi", () => ({ getPrintQueue: jest.fn(), updateQueuedPrint: jest.fn(), deleteQueuedPrint: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn() } }));

describe("PrintQueuePage", () => {
  beforeEach(() => { jest.clearAllMocks(); useAuth.mockReturnValue({ user: { role: "vendor" } }); });

  test("shows the loading state and then queue items", async () => {
    getPrintQueue.mockResolvedValue([{ id: 1, commission_request_id: 42, queue_status: "Queued", progress_percentage: 25, time_remaining: 2, priority: 1 }]);
    render(<PrintQueuePage />);
    expect(screen.getByText(/loading print queue/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: /print queue/i })).toBeInTheDocument());
    expect(screen.getByRole("heading", { name: "#42" })).toBeInTheDocument();
  });

  test("shows an empty queue message", async () => {
    getPrintQueue.mockResolvedValue([]);
    render(<PrintQueuePage />);
    expect(await screen.findByText(/your print queue is empty/i)).toBeInTheDocument();
  });
});
