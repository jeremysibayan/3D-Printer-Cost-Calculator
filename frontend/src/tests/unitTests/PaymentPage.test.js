import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PaymentPage from "../../components/pages/PaymentPage";
import { completePaymentAndAddToQueue } from "../../api/printQueueApi";

const replace = jest.fn();
jest.mock("../../api/printQueueApi", () => ({ completePaymentAndAddToQueue: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
jest.mock("sonner", () => ({ toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn(), info: jest.fn() } }));

describe("PaymentPage", () => {
  beforeEach(() => jest.clearAllMocks());

  test("submits payment and navigates to print queue", async () => {
    completePaymentAndAddToQueue.mockResolvedValue({});
    render(<PaymentPage requestId="12" />);
    fireEvent.change(screen.getByLabelText(/name on card/i), { target: { value: "Cedric Ignacio" } });
    fireEvent.change(screen.getByLabelText(/card number/i), { target: { value: "1234567890123456" } });
    fireEvent.change(screen.getByLabelText(/expiration/i), { target: { value: "12/30" } });
    fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: /complete payment/i }));
    await waitFor(() => expect(completePaymentAndAddToQueue).toHaveBeenCalledWith("12"));
    expect(replace).toHaveBeenCalledWith("/print-queue");
  });

  test("shows payment errors", async () => {
    completePaymentAndAddToQueue.mockRejectedValue({ response: { data: { detail: "Payment failed" } } });
    render(<PaymentPage requestId="12" />);
    fireEvent.change(screen.getByLabelText(/name on card/i), { target: { value: "Cedric" } });
    fireEvent.change(screen.getByLabelText(/card number/i), { target: { value: "1234" } });
    fireEvent.change(screen.getByLabelText(/expiration/i), { target: { value: "12/30" } });
    fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: /complete payment/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Payment failed");
  });
});
