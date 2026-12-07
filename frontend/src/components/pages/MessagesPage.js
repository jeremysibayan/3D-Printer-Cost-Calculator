"use client";

import React, { useEffect, useMemo, useState } from "react";

import {
  getMessages,
  markMessageAsRead,
  sendMessage,
} from "../../api/messageApi";

import {
  getCertainShoplist,
  getCommissionRequests,
  submitCommissionQuote,
  decideCommissionRequest,
  declineCommissionRequest,
} from "../../api/shopApi";

import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import "./MessagesPage.css";

function getThreadKey(message) {
  return [
    Math.min(message.sender_id, message.recipient_id),
    Math.max(message.sender_id, message.recipient_id),
    message.listing_id || "general",
    message.commission_request_id || "none",
  ].join("-");
}

function formatMessageTime(dateValue) {
  if (!dateValue) {
    return "";
  }

  return new Date(dateValue).toLocaleString();
}

function UserAvatar({ name, imageUrl, className = "" }) {
  const initial = name?.charAt(0).toUpperCase() || "?";

  return (
    <span className={`message-user-avatar ${className}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={`${name}'s profile`} />
      ) : (
        initial
      )}
    </span>
  );
}

function QuoteEventCard({ request }) {
  if (
    request.quoted_price === null ||
    request.quoted_price === undefined
  ) {
    return null;
  }

  return (
    <article className="quote-event-card">
      <p className="quote-event-label">
        Vendor Offer
      </p>

      <h3>${request.quoted_price}</h3>

      <p>
        Status:{" "}
        <strong>{request.status}</strong>
      </p>
    </article>
  );
}

function CommissionRequestCard({ request, listing }) {
  return (
    <article className="commission-request-card">
      {listing?.image_url && (
        <img
          src={listing.image_url}
          alt={listing.title || request.item_name}
          className="commission-request-image"
        />
      )}

      <div className="commission-request-card-content">
        <p className="commission-request-label">
          Commission Request
        </p>

        <h3>{request.item_name}</h3>

        <p className="commission-request-description">
          {request.description}
        </p>

        <div className="commission-request-details">
          <span>
            Material: <strong>{request.material_type}</strong>
          </span>

          <span>
            Budget: <strong>${request.budget}</strong>
          </span>

          <span>
            Delivery:{" "}
            <strong>{request.delivery_days} days</strong>
          </span>
        </div>
      </div>
    </article>
  );
}

function QuoteActions({
  request,
  currentUser,
  onUpdated,
  onMessageCreated,
}) {

  const router = useRouter();

  const [quotedPrice, setQuotedPrice] = useState(
    request.quoted_price || ""
  );

  const [vendorMessage, setVendorMessage] = useState(
    ""
  );

  const [clientMessage, setClientMessage] = useState(
    ""
  );

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const isVendor =
    currentUser?.id === request.vendor_id;

  const isClient =
    currentUser?.id === request.client_id;

  const canVendorQuote =
    isVendor &&
    ["submitted", "negotiation_requested"].includes(
      request.status
    );

  const canVendorDecline =
    isVendor && request.status === "submitted";

  const canClientDecide =
    isClient && request.status === "quoted";

  const sendEventMessage = async (text, recipientId) => {
    const newMessage = await sendMessage({
      recipient_id: recipientId,
      message_text: text,
      listing_id: request.listing_id,
      commission_request_id: request.id,
    });

    onMessageCreated(newMessage);
  };

  const handleSubmitQuote = async (event) => {
    event.preventDefault();
    setBusy(true);
    setActionError("");

    try {
      const updatedRequest =
        await submitCommissionQuote(request.id, {
          quoted_price: Number(quotedPrice),
          vendor_message: vendorMessage || null,
        });

      await sendEventMessage(
        vendorMessage
          ? `Your quote: $${quotedPrice} - ${vendorMessage}`
          : `Your quote: $${quotedPrice}.`,
        request.client_id
      );

      onUpdated(updatedRequest);
      setVendorMessage("");
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.detail ||
          "Unable to submit the quote."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVendorDecline = async () => {
    setBusy(true);
    setActionError("");

    try {
      const updatedRequest =
        await declineCommissionRequest(request.id);

      await sendEventMessage(
        "Vendor declined your request.",
        request.client_id
      );

      onUpdated(updatedRequest);
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.detail ||
          "Unable to decline this request."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleClientDecision = async (action) => {
    setBusy(true);
    setActionError("");

    try {
      const updatedRequest =
        await decideCommissionRequest(
          request.id,
          action,
          action === "negotiate"
            ? clientMessage
            : null
        );

      let eventMessage;

      if (action === "accepted") {
        eventMessage = "You accepted the quote.";
      } else if (action === "rejected") {
        eventMessage = "You rejected the quote.";
      } else {
        eventMessage =
          `Your negotiation: ${clientMessage}`;
      }

      await sendEventMessage(
        eventMessage,
        request.vendor_id
      );

      onUpdated(updatedRequest);
      setClientMessage("");

      if (action === "accepted" || action === "accept") {
        router.push(`/payment/${request.id}`);
      }

    } catch (requestError) {
      setActionError(
        requestError.response?.data?.detail ||
          "Unable to update the quote decision."
      );
    } finally {
      setBusy(false);
    }
  };

  if (
    !canVendorQuote &&
    !canVendorDecline &&
    !canClientDecide
  ) {
    return null;
  }

  return (
    <section className="quote-actions-panel">
      {actionError && (
        <p className="messages-error" role="alert">
          {actionError}
        </p>
      )}

      {canVendorQuote && (
        <form
          className="quote-action-form"
          onSubmit={handleSubmitQuote}
        >
          <label>
            Quote price
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={quotedPrice}
              onChange={(event) =>
                setQuotedPrice(event.target.value)
              }
              required
            />
          </label>

          <textarea
            value={vendorMessage}
            onChange={(event) =>
              setVendorMessage(event.target.value)
            }
            placeholder="Optional message to the client..."
            rows="2"
          />

          <div className="quote-action-buttons">
            <button type="submit" disabled={busy}>
              {busy ? "Submitting..." : "Submit Quote"}
            </button>

            {canVendorDecline && (
              <button
                type="button"
                className="request-danger-button"
                onClick={handleVendorDecline}
                disabled={busy}
              >
                {busy ? "Declining..." : "Decline Request"}
              </button>
            )}
          </div>

        </form>
      )}

      {canClientDecide && (
        <div className="client-decision-actions">
          <button
            type="button"
            onClick={() =>
              handleClientDecision("accepted")
            }
            disabled={busy}
          >
            Accept Quote
          </button>

          <button
            type="button"
            className="request-danger-button"
            onClick={() =>
              handleClientDecision("rejected")
            }
            disabled={busy}
          >
            Reject Quote
          </button>

          <textarea
            value={clientMessage}
            onChange={(event) =>
              setClientMessage(event.target.value)
            }
            placeholder="Optional negotiation message..."
            rows="2"
          />

          <button
            type="button"
            className="request-secondary-button"
            onClick={() =>
              handleClientDecision("negotiate")
            }
            disabled={busy || !clientMessage.trim()}
          >
            Request Negotiation
          </button>
        </div>
      )}
    </section>
  );
}

function Message() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [selectedThreadKey, setSelectedThreadKey] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [commissionRequests, setCommissionRequests] = useState([]);
  const [listingDetails, setListingDetails] = useState({});

  const loadMessages = async () => {
  try {
    const [messageData, requestData] =
      await Promise.all([
        getMessages(),
        getCommissionRequests(),
      ]);

    setMessages(messageData);
    setCommissionRequests(requestData);
    setError("");

    const listingIds = [
      ...new Set(
        requestData
          .map((request) => request.listing_id)
          .filter(Boolean)
      ),
    ];

    const listingResults = await Promise.all(
      listingIds.map(async (listingId) => {
        try {
          const listing = await getCertainShoplist(listingId);

          return {
            listingId,
            listing,
          };
        } catch (listingError) {
          return {
            listingId,
            listing: null,
          };
        }
      })
    );

    const listingMap = {};

    listingResults.forEach(({ listingId, listing }) => {
      listingMap[listingId] = listing;
    });

    setListingDetails(listingMap);
  } catch (requestError) {
    setError(
      requestError.response?.data?.detail ||
        "Unable to load your messages."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    loadMessages();

    const pollingInterval = window.setInterval(() => {
      loadMessages();
    }, 5000);

    return () => {
      window.clearInterval(pollingInterval);
    };
  }, []);

  const threads = useMemo(() => {
    const groupedThreads = new Map();

    messages.forEach((message) => {
      const key = getThreadKey(message);

      if (!groupedThreads.has(key)) {
        const viewingOwnMessage =
          message.sender_id === user?.id;

        const otherUserId = viewingOwnMessage
          ? message.recipient_id
          : message.sender_id;

        const otherUserName = viewingOwnMessage
          ? message.recipient_username ||
            `User #${message.recipient_id}`
          : message.sender_username ||
            `User #${message.sender_id}`;

        const otherUserImage = viewingOwnMessage
          ? message.recipient_profile_image_url
          : message.sender_profile_image_url;

        groupedThreads.set(key, {
          key,
          otherUserId,
          otherUserName,
          otherUserImage,
          listingId: message.listing_id,
          commissionRequestId:
            message.commission_request_id,
          messages: [],
        });
      }

      groupedThreads.get(key).messages.push(message);
    });

    return Array.from(groupedThreads.values()).sort((a, b) => {
      const newestA =
        a.messages[a.messages.length - 1]?.created_at || "";

      const newestB =
        b.messages[b.messages.length - 1]?.created_at || "";

      return new Date(newestB) - new Date(newestA);
    });
  }, [messages, user?.id]);

  useEffect(() => {
    if (!selectedThreadKey && threads.length > 0) {
      setSelectedThreadKey(threads[0].key);
    }
  }, [threads, selectedThreadKey]);

  const selectedThread = threads.find(
    (thread) => thread.key === selectedThreadKey
  );

  const selectedRequest =
    selectedThread?.commissionRequestId
      ? commissionRequests.find(
          (request) =>
            request.id ===
            selectedThread.commissionRequestId
        )
      : null;

  const handleRequestUpdated = (updatedRequest) => {
    setCommissionRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === updatedRequest.id
          ? updatedRequest
          : request
      )
    ); 
  };

  const handleMessageCreated = (newMessage) => {
    setMessages((currentMessages) => [
      ...currentMessages,
      newMessage,
    ]);
  };

  const handleSelectThread = async (thread) => {
    setSelectedThreadKey(thread.key);

    const unreadMessages = thread.messages.filter(
      (message) =>
        message.recipient_id === user?.id &&
        !message.read_at
    );

    for (const message of unreadMessages) {
      try {
        await markMessageAsRead(message.id);
      } catch (requestError) {
        console.error("Unable to mark message as read.", requestError);
      }
    }

    if (unreadMessages.length > 0) {
      setMessages((currentMessages) =>
        currentMessages.map((message) =>
          unreadMessages.some(
            (unreadMessage) => unreadMessage.id === message.id
          )
            ? {
                ...message,
                read_at: new Date().toISOString(),
              }
            : message
        )
      );
    }
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || !selectedThread) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const newMessage = await sendMessage({
        recipient_id: selectedThread.otherUserId,
        message_text: trimmedMessage,
        listing_id: selectedThread.listingId,
        commission_request_id:
          selectedThread.commissionRequestId,
      });

      setMessages((currentMessages) => [
        ...currentMessages,
        newMessage,
      ]);

      setMessageText("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Unable to send your message."
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <main className="messages-page">
        <p className="messages-loading">Loading messages...</p>
      </main>
    );
  }

  return (
    <main className="messages-page">
      <div className="messages-header">
        <div>
          {/* <p className="messages-eyebrow">Communication</p> */}
          <h1>Messages</h1>
          <p>Communicate with clients and vendors.</p>
        </div>
      </div>

      {error && (
        <p className="messages-error" role="alert">
          {error}
        </p>
      )}

      <section className="messages-layout">
        <aside className="conversation-list">
          <div className="conversation-list-header">
            <h2>Conversations</h2>
            <span>{threads.length}</span>
          </div>

          {threads.length === 0 ? (
            <p className="empty-conversations">
              No conversations yet.
            </p>
          ) : (
            threads.map((thread) => {
              const latestMessage =
                thread.messages[thread.messages.length - 1];

              const unreadCount = thread.messages.filter(
                (message) =>
                  message.recipient_id === user?.id &&
                  !message.read_at
              ).length;

              return (
                <button
                  type="button"
                  className={`conversation-item ${
                    selectedThreadKey === thread.key
                      ? "conversation-item-active"
                      : ""
                  }`}
                  key={thread.key}
                  onClick={() => handleSelectThread(thread)}
                >
                  <div className="conversation-user">
                    <UserAvatar
                      name={thread.otherUserName}
                      imageUrl={thread.otherUserImage}
                    />

                    <strong>{thread.otherUserName}</strong>
                  </div>

                  <span>
                    {thread.commissionRequestId
                      ? "Commission request"
                      : thread.listingId
                        ? `Listing #${thread.listingId}`
                        : "General message"}
                  </span>

                  <p>{latestMessage?.message_text}</p>

                  {unreadCount > 0 && (
                    <b>{unreadCount}</b>
                  )}
                </button>
              );
            })
          )}
        </aside>

        <section className="conversation-panel">
          {!selectedThread ? (
            <div className="no-conversation-selected">
              <h2>Select a conversation</h2>
              <p>
                Your messages will appear here.
              </p>
            </div>
          ) : (
            <>
              <header className="conversation-header">
                <div>
                  <p className="messages-eyebrow">
                    Conversation
                  </p>

                  <div className="conversation-user conversation-user-header">
                    <UserAvatar
                      name={selectedThread.otherUserName}
                      imageUrl={selectedThread.otherUserImage}
                    />

                    <h2>{selectedThread.otherUserName}</h2>
                  </div>

                  <span>
                    {selectedThread.commissionRequestId
                      ? "Commission request"
                      : selectedThread.listingId
                        ? `Listing #${selectedThread.listingId}`
                        : "General message"}
                  </span>
                </div>
              </header>

              <div className="conversation-messages">
                {selectedRequest && (
                  <CommissionRequestCard
                    request={selectedRequest}
                    listing={
                      listingDetails[selectedRequest.listing_id]
                    }
                  />
                )}

                {selectedRequest && (
                  <QuoteEventCard
                    request={selectedRequest}
                  />
                )}

                {selectedThread.messages.map((message) => {
                  const isOwnMessage =
                    message.sender_id === user?.id;

                  return (
                    <div
                      className={`message-bubble ${
                        isOwnMessage
                          ? "message-bubble-own"
                          : "message-bubble-other"
                      }`}
                      key={message.id}
                    >
                      <p>{message.message_text}</p>

                      <small>
                        {formatMessageTime(message.created_at)}
                      </small>
                    </div>
                  );
                })}
              </div>
              
              {selectedRequest && (
                <QuoteActions
                  request={selectedRequest}
                  currentUser={user}
                  onUpdated={handleRequestUpdated}
                  onMessageCreated={handleMessageCreated}
                />
              )}
              
              <form
                className="message-composer"
                onSubmit={handleSendMessage}
              >
                <textarea
                  value={messageText}
                  onChange={(event) =>
                    setMessageText(event.target.value)
                  }
                  placeholder="Write a message..."
                  rows="3"
                  maxLength="5000"
                />

                <button
                  type="submit"
                  disabled={sending || !messageText.trim()}
                >
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          )}
        </section>
      </section>
    </main>
  );
}

export default Message;