"use client";

import ProtectedRoute from "../../../../components/ProtectedRoute";
import ShopListingPage from "../../../../components/pages/ShopListingPage";

export default function Page() {
    return (
        <ProtectedRoute>
            <ShopListingPage />
        </ProtectedRoute>
    );
}