"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import Message from "../../../components/pages/MessagesPage";

export default function Page() {
  return (
    <ProtectedRoute>
      <Message />
    </ProtectedRoute>
  );
}