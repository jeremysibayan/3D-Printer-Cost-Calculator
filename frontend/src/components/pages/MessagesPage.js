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
} from "../../api/shopApi";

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

function CommissionRequestCard({ request, listing}) {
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

          <span>
            Status: <strong>{request.status}</strong>
          </span>
        </div>

        {request.quoted_price !== null &&
          request.quoted_price !== undefined && (
            <p className="commission-request-quote">
              Vendor Quote:{" "}
              <strong>${request.quoted_price}</strong>
            </p>
          )}
      </div>
    </article>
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

        groupedThreads.set(key, {
          key,
          otherUserId,
          otherUserName,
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
          <p className="messages-eyebrow">Communication</p>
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
                  <strong>
                    {thread.otherUserName}
                  </strong>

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

                  <h2>
                    {selectedThread.otherUserName}
                  </h2>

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
                {selectedThread.messages.map((message) => {
                  const isOwnMessage =
                    message.sender_id === user?.id;

                  const request = message.commission_request_id
                    ? commissionRequests.find(
                      (item) =>
                        item.id === message.commission_request_id
                      )
                    : null;

                  const firstRequestMessage =
                      selectedThread.messages.find(
                        (item) =>
                          item.commission_request_id ===
                          message.commission_request_id
                      );

                  const shouldShowRequestCard =
                      request &&
                      firstRequestMessage?.id === message.id;

                  return (
                    <React.Fragment key={message.id}>
                      {shouldShowRequestCard && (
                        <CommissionRequestCard
                          request={request}
                          listing={
                            listingDetails[request.listing_id]
                          }
                        />
                      )}

                      {!shouldShowRequestCard && (
                        <div
                          className={`message-bubble ${
                            isOwnMessage
                              ? "message-bubble-own"
                              : "message-bubble-other"
                          }`}
                        >
                          <p>{message.message_text}</p>

                          <small>
                            {formatMessageTime(message.created_at)}
                          </small>
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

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