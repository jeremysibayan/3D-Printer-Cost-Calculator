"use client";

import ProtectedRoute from "../../../../components/ProtectedRoute";
import PaymentPage from "../../../../components/pages/PaymentPage";

export default function Page() {
    return (
        <ProtectedRoute allowedRoles={["client"]}>
            <PaymentPage />
        </ProtectedRoute>
    );
}