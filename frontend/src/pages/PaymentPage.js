import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const request = location.state?.request;

  return (
    <main className="payment-page">
      <h1>Payment</h1>

      <p>
        This is a simulated payment page for the class project.
      </p>

      {request && (
        <p>
          Amount due: ${request.quoted_price}
        </p>
      )}

      <button
        type="button"
        onClick={() => navigate("/commission-requests")}
      >
        Confirm Demo Payment
      </button>
    </main>
  );
}

export default PaymentPage;