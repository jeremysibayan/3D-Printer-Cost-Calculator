"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  getMessages,
  markMessageAsRead,
  sendMessage,
} from "../../api/messageApi";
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

function Message() {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [selectedThreadKey, setSelectedThreadKey] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = async () => {
    try {
      const messageData = await getMessages();
      setMessages(messageData);
      setError("");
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
        const otherUserId =
          message.sender_id === user?.id
            ? message.recipient_id
            : message.sender_id;

        groupedThreads.set(key, {
          key,
          otherUserId,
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
                    User #{thread.otherUserId}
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
                    User #{selectedThread.otherUserId}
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