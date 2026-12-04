"use client";

import ProtectedRoute from "../../../components/ProtectedRoute";
import Profile from "../../../components/pages/Profile";

export default function Page() {
    return (
        <ProtectedRoute>
            <Profile />
        </ProtectedRoute>
    );
}