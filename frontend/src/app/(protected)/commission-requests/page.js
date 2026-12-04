"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import CommissionRequestsPage from "../../../components/pages/CommissionRequestsPage";

export default function Page() {
  return (
    <ProtectedRoute>
      <CommissionRequestsPage />
    </ProtectedRoute>
  );
}