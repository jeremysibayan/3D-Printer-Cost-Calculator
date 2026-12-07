"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { completePaymentAndAddToQueue } from "../../api/printQueueApi";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { toast } from "sonner";
import "./PaymentPage.css";

function PaymentPage({ requestId }) {
  const router = useRouter();

  const [cardData, setCardData] = useState({
    cardName: "",
    cardNumber: "",
    expiration: "",
    cvv: "",
  });

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setCardData({
      ...cardData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError("");

    try {
      await completePaymentAndAddToQueue(requestId);

      toast.success("Payment completed successfully.");
      router.replace("/print-queue");
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to complete payment."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="payment-page">
      <section className="payment-card">
        <p className="payment-eyebrow">Checkout</p>

        <h1>Complete Payment</h1>

        <p className="payment-description">
          Enter payment information to place this commission
          in the print queue.
        </p>

        <p className="payment-demo-note">
          This is a simulated payment for demonstration purposes.
          No card information is stored.
        </p>

        {error && (
          <p className="payment-error" role="alert">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <Label>
            Name on Card
            <Input
              name="cardName"
              value={cardData.cardName}
              onChange={handleChange}
              required
            />
          </Label>

          <Label>
            Card Number
            <Input
              name="cardNumber"
              inputMode="numeric"
              maxLength="19"
              placeholder="1234 5678 9012 3456"
              value={cardData.cardNumber}
              onChange={handleChange}
              required
            />
          </Label>

          <div className="payment-row">
            <Label>
              Expiration
              <Input
                name="expiration"
                placeholder="MM/YY"
                value={cardData.expiration}
                onChange={handleChange}
                required
              />
            </Label>

            <Label>
              CVV
              <Input
                name="cvv"
                type="password"
                maxLength="4"
                value={cardData.cvv}
                onChange={handleChange}
                required
              />
            </Label>
          </div>

          <Button type="submit" disabled={processing}>
            {processing
              ? "Processing..."
              : "Complete Payment"}
          </Button>
        </form>
      </section>
    </main>
  );
}

export default PaymentPage;