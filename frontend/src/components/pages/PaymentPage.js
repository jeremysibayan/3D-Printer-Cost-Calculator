"use client";

import React from "react";
// import { useLocation, useNavigate } from "";
import { useParams, useRouter } from "next/navigation";
// CREATE getCommissionRequest FUNCTION IN src/api/shopApi.js
// import { getCommissionRequest } from "../api/shopApi";

function PaymentPage() {
  const router = useRouter();
  // const { requestId } = useParams();

  const [request, setRequest] = useState(null);
  const [error, setError] = useState("");

  // useEffect(() => {
  //   if (!requestId) {
  //     return;
  //   }

  //   async function loadRequest() {
  //     try {
  //       const data = await getCommissionRequest(requestId);
  //       setRequest(data);
  //     } catch (requestError) {
  //       setError(
  //         requestError.response?.data?.detail ||
  //           "Unable to load payment request."
  //       );
  //     }
  //   }

  //   loadRequest();
  // }, [requestId]);

  return (
    <main className="payment-page">
      <h1>Payment</h1>

      <p>
        This is a simulated payment page for the class project.
      </p>

      {/* {error && <p role="alert">{error}</p>} */}

      {request && (
        <p>
          Amount due: ${request.quoted_price}
        </p>
      )}

      <button
        type="button"
        onClick={() => router.push("/commission-requests")}
      >
        Confirm Demo Payment
      </button>
    </main>
  );
}

export default PaymentPage;