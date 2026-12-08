import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import CommissionModal from "../../components/CommissionModal";
import { customerRequestProduct } from "../../api/shopApi";
import { sendMessage } from "../../api/messageApi";

jest.mock("../../api/shopApi", () => ({ customerRequestProduct: jest.fn() }));
jest.mock("../../api/messageApi", () => ({ sendMessage: jest.fn() }));

describe("CommissionModal", () => {
  beforeEach(() => { jest.clearAllMocks(); });

  test("renders nothing when closed", () => {
    const { container } = render(<CommissionModal isOpen={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("submits a commission request and sends a message", async () => {
    customerRequestProduct.mockResolvedValue({ id: 8, vendor_id: 4 });
    sendMessage.mockResolvedValue({ id: 9 });
    const { container } = render(<CommissionModal isOpen selectedItem={{ id: 2, title: "Dragon", material_type: "PLA", base_price: 20 }} onClose={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText(/describe dimensions/i), { target: { value: "Large model" } });
    fireEvent.submit(container.querySelector("form"));
    await waitFor(() => expect(customerRequestProduct).toHaveBeenCalledWith(2, expect.objectContaining({ item_name: "Dragon", description: "Large model" })));
    expect(sendMessage).toHaveBeenCalledWith(expect.objectContaining({ recipient_id: 4, commission_request_id: 8 }));
    expect(await screen.findByRole("status")).toHaveTextContent(/request sent/i);
  });

  test("shows an error when the listing is missing", async () => {
    const { container } = render(<CommissionModal isOpen selectedItem={{ title: "Missing ID" }} onClose={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText(/describe dimensions/i), { target: { value: "Details" } });
    fireEvent.submit(container.querySelector("form"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/selected listing could not be identified/i);
  });
});
