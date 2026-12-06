"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  decideCommissionRequest,
  declineCommissionRequest,
  getCommissionRequests,
  submitCommissionQuote,
} from "../../api/shopApi";

import { addRequestToQueue } from "../../api/printQueueApi";

import { Button } from "../ui/button";
import { useAuth } from "../../context/AuthContext";
// import "/CommissionRequestPage.css";

function CommissionRequestsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const isVendor = user?.role === "vendor";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [quoteInputs, setQuoteInputs] = useState({});

  const [queueingRequestId, setQueueingRequestId] =
    useState(null);

  const [queuedRequestIds, setQueuedRequestIds] =
    useState([]);

  const [showQueueSuccess, setShowQueueSuccess] =
    useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const data = await getCommissionRequests();
      setRequests(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to load commission requests."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateQuoteInput(requestId, field, value) {
    setQuoteInputs((current) => ({
      ...current,
      [requestId]: {
        ...current[requestId],
        [field]: value,
      },
    }));
  }

  async function handleSubmitQuote(event, requestId) {
    event.preventDefault();

    const input = quoteInputs[requestId] || {};
    const quotedPrice = Number(input.quotedPrice);

    if (!quotedPrice || quotedPrice <= 0) {
      setError("Enter a valid quote amount.");
      return;
    }

    try {
      setError("");
      setMessage("");

      await submitCommissionQuote(requestId, {
        quoted_price: quotedPrice,
        vendor_message: input.vendorMessage || null,
      });

      setMessage("Quote submitted successfully.");
      await loadRequests();
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to submit quote."
      );
    }
  }

  async function handleVendorDecline(requestId) {
    const confirmed = window.confirm(
      "Are you sure you want to decline this request?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await declineCommissionRequest(requestId);

      setMessage("Request declined.");
      await loadRequests();
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to decline the request."
      );
    }
  }

  async function handleAddToQueue(requestId) {
    try {
      setQueueingRequestId(requestId);
      setError("");
      setMessage("");

      await addRequestToQueue(requestId);

      setQueuedRequestIds((currentIds) => [
        ...currentIds,
        requestId,
      ]);

      setMessage("Request added to the print queue.");
      setShowQueueSuccess(true);
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to add request to the print queue."
      );
    } finally {
      setQueueingRequestId(null);
    }
  }

  async function handleDecision(
    requestId,
    action,
    clientMessage = null
  ) {
    try {
      setError("");
      setMessage("");

      // const updatedRequest = await decideCommissionRequest(
      //   requestId,
      //   action,
      //   clientMessage
      // );

      await decideCommissionRequest(
        requestId,
        action,
        clientMessage
      );

      if (action === "accepted") {
        router.push(`/payment/${requestId}`, {
          // state: { request: updatedRequest },
        });
        return;
      }

      setMessage(
        action === "negotiate"
          ? "Negotiation request sent to the vendor."
          : "Quote rejected."
      );

      await loadRequests();
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to update the quote decision."
      );
    }
  }

  if (loading) {
    return (
      <main className="commission-requests-page">
        <p>Loading requests...</p>
      </main>
    );
  }

  if (showQueueSuccess) {
    return (
      <main className="commission-requests-page">
        <section className="request-card queue-success-card">
          <h1>Request Added Successfully</h1>

          <p>
            The accepted request was added to the print queue.
          </p>

          <div className="queue-success-actions">
            <Button
              type="button"
              className="queue-success-primary"
              onClick={() => router.push("/print-queue")}
            >
              View Print Queue
            </Button>

            <Button
              type="button"
              variant="outline"
              className="queue-success-secondary"
              onClick={() => setShowQueueSuccess(false)}
            >
              Back to Requests
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="commission-requests-page">
      <h1>
        {isVendor
          ? "Incoming Quote Requests"
          : "My Quote Requests"}
      </h1>

      <p>
        {isVendor
          ? "Review client requests and submit quotes."
          : "Review quotes submitted by vendors."}
      </p>

      {error && (
        <p
          className="request-error"
          role="alert"
          style={{ color: "#ff0000" }}
        >
          {error}
        </p>
      )}

      {message && (
        <p className="request-success" role="status">
          {message}
        </p>
      )}

      {requests.length === 0 ? (
        <section className="request-empty">
          No commission requests yet.
        </section>
      ) : (
        <section className="request-list">
          {requests.map((request) => {
            const quoteInput = quoteInputs[request.id] || {};

            const canSubmitQuote =
              isVendor &&
              (request.status === "submitted" ||
                request.status === "negotiation_requested");

            const canClientRespond =
              !isVendor &&
              (request.status === "quoted" ||
                request.status === "vendor_declined");

            return (
              <article
                className="request-card"
                key={request.id}
              >
                <h2>{request.item_name}</h2>

                <p>{request.description}</p>

                <div className="request-details">
                  <span>
                    Budget: ${request.budget}
                  </span>

                  <span>
                    Material: {request.material_type}
                  </span>

                  <span>
                    Delivery: {request.delivery_days} days
                  </span>

                  <span>
                    Status: {request.status}
                  </span>
                </div>

                {request.vendor_message && (
                  <div className="vendor-message">
                    <strong>Vendor Message:</strong>
                    <p>{request.vendor_message}</p>
                  </div>
                )}

                {request.client_message && (
                  <div className="client-message">
                    <strong>Client Message:</strong>
                    <p>{request.client_message}</p>
                  </div>
                )}

                {request.quoted_price !== null &&
                  request.quoted_price !== undefined && (
                    <div className="submitted-quote">
                      <strong>
                        Vendor Quote: ${request.quoted_price}
                      </strong>
                    </div>
                  )}

                {isVendor &&
                  request.status === "accepted" &&
                  !queuedRequestIds.includes(request.id) && (
                    <Button
                      type="button"
                      onClick={() =>
                        handleAddToQueue(request.id)
                      }
                      disabled={
                        queueingRequestId === request.id
                      }
                    >
                      {queueingRequestId === request.id
                        ? "Adding..."
                        : "Add to Print Queue"}
                    </Button>
                  )}

                {canSubmitQuote && (
                  <form
                    className="quote-form"
                    onSubmit={(event) =>
                      handleSubmitQuote(
                        event,
                        request.id
                      )
                    }
                  >
                    <label>
                      Quote Amount

                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        value={
                          quoteInput.quotedPrice || ""
                        }
                        onChange={(event) =>
                          updateQuoteInput(
                            request.id,
                            "quotedPrice",
                            event.target.value
                          )
                        }
                      />
                    </label>

                    <label>
                      Message to Client

                      <textarea
                        rows="3"
                        value={
                          quoteInput.vendorMessage || ""
                        }
                        onChange={(event) =>
                          updateQuoteInput(
                            request.id,
                            "vendorMessage",
                            event.target.value
                          )
                        }
                      />
                    </label>

                    <Button 
                      type="submit"
                      variant="default"
                      >
                      Submit Quote
                    </Button>

                    {request.status === "submitted" && (
                      <Button
                        type="button"
                        variant="orange_button"
                        onClick={() =>
                          handleVendorDecline(
                            request.id
                          )
                        }
                      >
                        Decline Request
                      </Button>
                    )}
                  </form>
                )}

                {canClientRespond && (
                  <div className="request-actions">
                    {request.status === "quoted" && (
                      <>
                        <Button
                          type="button"
                          variant="default"
                          onClick={() =>
                            handleDecision(
                              request.id,
                              "accepted"
                            )
                          }
                        >
                          Accept Quote
                        </Button>

                        <Button
                          type="button"
                          variant="delete_button"
                          onClick={() => {
                            const confirmed =
                              window.confirm(
                                "Are you sure you want to reject this quote?"
                              );

                            if (confirmed) {
                              handleDecision(
                                request.id,
                                "rejected"
                              );
                            }
                          }}
                        >
                          Reject Quote
                        </Button>
                      </>
                    )}

                    <Button
                      type="button"
                      variant="default"
                      onClick={() => {
                        const negotiationMessage =
                          window.prompt(
                            "Enter a message to the vendor:"
                          );

                        if (
                          negotiationMessage !== null
                        ) {
                          handleDecision(
                            request.id,
                            "negotiate",
                            negotiationMessage
                          );
                        }
                      }}
                    >
                      Request Negotiation
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default CommissionRequestsPage;