"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import CostBuildPage from "../../../components/pages/CostBuildPage";

export default function Page() {
    return (
        <ProtectedRoute allowedRoles={["vendor"]}>
            <CostBuildPage />;
        </ProtectedRoute>
    );
}