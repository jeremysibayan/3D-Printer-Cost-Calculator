import React from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";

import Login from "./pages/LoginPage";
import Register from "./pages/RegisterPage";
import CostBuildPage from "./pages/CostBuildPage";
import SavedBuildsPage from "./pages/SavedBuildsPage";
import Profile from "./pages/Profile";
import ShopPage from "./pages/ShopPage";
import PrintQueuePage from "./pages/PrintQueuePage";
import ShopListingPage from "./pages/ShopListingPage";
import CommissionRequestsPage from "./pages/CommissionRequestsPage";
import PaymentPage from "./pages/PaymentPage";

function TemporaryPage({ title }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>This page will be completed next.</p>
    </section>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Vendor-only pages */}
              <Route
                element={
                  <ProtectedRoute allowedRoles={["vendor"]} />
                }
              >
                <Route
                  path="/build-cost"
                  element={<CostBuildPage />}
                />

                <Route
                  path="/saved-builds"
                  element={<SavedBuildsPage />}
                />
              </Route>

              {/* Pages available to all authenticated users */}
              <Route
                path="/profile"
                element={<Profile />}
              />

              <Route
                path="/account"
                element={<Profile />}
              />

              <Route
                path="/shop"
                element={<ShopPage />}
              />

              <Route
                path="/print-queue"
                element={<PrintQueuePage />}
              />

              <Route
                path="/shop/:listingId"
                element={<ShopListingPage />}
              />

              <Route
                path="/payment/:requestId"
                element={
                  <ProtectedRoute allowedRoles={["client"]}>
                    <PaymentPage />
                  </ProtectedRoute>
                }
              />

              <Route
                  path="/commission-requests"
                  element={<CommissionRequestsPage />}
                />

            </Route>
          </Route>

          <Route
            path="*"
            element={<TemporaryPage title="Page Not Found" />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;