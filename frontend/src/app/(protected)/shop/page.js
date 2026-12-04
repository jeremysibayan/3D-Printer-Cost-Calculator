"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import ShopPage from "../../../components/pages/ShopPage";

export default function Page() {
    return (
        <ProtectedRoute>
            <ShopPage />
        </ProtectedRoute>
    );
}