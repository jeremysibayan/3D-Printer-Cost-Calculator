"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import PrintQueuePage from "../../../components/pages/PrintQueuePage";

export default function Page() {
    return (
        <ProtectedRoute>
            <PrintQueuePage />
        </ProtectedRoute>
    );
}