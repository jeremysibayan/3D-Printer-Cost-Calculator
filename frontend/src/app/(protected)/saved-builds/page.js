"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import SavedBuildsPage from "../../../components/pages/SavedBuildsPage";

export default function Page() {
    return (
        <ProtectedRoute allowedRoles={["vendor"]}>
            <SavedBuildsPage />;
        </ProtectedRoute>
    );
}