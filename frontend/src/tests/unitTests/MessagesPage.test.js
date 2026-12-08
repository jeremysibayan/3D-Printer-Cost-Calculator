import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MessagesPage from "../../components/pages/MessagesPage";
import { getMessages, sendMessage } from "../../api/messageApi";
import { getCommissionRequests, getCertainShoplist } from "../../api/shopApi";
import { useAuth } from "../../context/AuthContext";

jest.mock("../../api/messageApi", () => ({ getMessages: jest.fn(), sendMessage: jest.fn(), markMessageAsRead: jest.fn() }));
jest.mock("../../api/shopApi", () => ({ getCommissionRequests: jest.fn(), getCertainShoplist: jest.fn(), submitCommissionQuote: jest.fn(), decideCommissionRequest: jest.fn(), declineCommissionRequest: jest.fn() }));
jest.mock("../../context/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

describe("MessagesPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuth.mockReturnValue({ user: { id: 1, role: "client" } });
    getCommissionRequests.mockResolvedValue([]);
    getCertainShoplist.mockResolvedValue(null);
  });

  test("shows empty conversations", async () => {
    getMessages.mockResolvedValue([]);
    render(<MessagesPage />);
    expect(await screen.findByText(/no conversations yet/i)).toBeInTheDocument();
  });

  test("opens a conversation and sends a message", async () => {
    getMessages.mockResolvedValue([{ id: 1, sender_id: 2, recipient_id: 1, sender_username: "Vendor", message_text: "Hello", created_at: "2026-01-01T12:00:00Z" }]);
    sendMessage.mockResolvedValue({ id: 2, sender_id: 1, recipient_id: 2, message_text: "Thanks", created_at: "2026-01-01T12:01:00Z" });
    render(<MessagesPage />);
    expect((await screen.findAllByText("Hello")).length).toBeGreaterThan(0);
    fireEvent.change(screen.getByPlaceholderText(/write a message/i), { target: { value: "Thanks" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(sendMessage).toHaveBeenCalledWith(expect.objectContaining({ recipient_id: 2, message_text: "Thanks" })));
  });
});
