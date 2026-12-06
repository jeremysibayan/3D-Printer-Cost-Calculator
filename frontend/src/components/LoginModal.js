"use client";

import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import "./LoginModal.css";

function LoginModal({ isOpen, onClose, onSuccess }) {
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    username_or_email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await login(formData);
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Login failed. Please check your credentials."
      );
      setSubmitting(false);
      return;
    }

    setSubmitting(false);

    if (typeof onSuccess === "function") {
        onSuccess();
    } else {
        onClose();
    }
  };

  return (
    <div className="login-modal-overlay" role="dialog" aria-modal="true">
      <div className="login-modal">
        <button
          type="button"
          className="login-modal-close"
          onClick={onClose}
          aria-label="Close login dialog"
        >
          ×
        </button>

        <h2>Log In to Continue</h2>
        <p>You must be logged in to request a quote.</p>

        <form onSubmit={handleSubmit}>
          <Label htmlFor="modal-username">
            Username or Email
          </Label>

          <Input
            id="modal-username"
            name="username_or_email"
            type="text"
            value={formData.username_or_email}
            onChange={handleChange}
            required
          />

          <Label htmlFor="modal-password">
            Password
          </Label>

          <Input
            id="modal-password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {error && (
            <p className="login-modal-error" role="alert">
              {error}
            </p>
          )}

          <div className="login-modal-actions">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={submitting}>
              {submitting ? "Logging in..." : "Log In"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default LoginModal;