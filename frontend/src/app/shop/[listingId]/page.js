"use client";

// Users must be logged in to view the listings
import ProtectedRoute from "../../../components/ProtectedRoute";
import ShopListingPage from "../../../components/pages/ShopListingPage";

export default function Page() {
    return (
        <ProtectedRoute>
            <ShopListingPage />
        </ProtectedRoute>
    );
}