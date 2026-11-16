import React from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";

function TemporaryPage({ title }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>This page will be completed in its assigned section.</p>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={<TemporaryPage title="Dashboard" />}
            />

            <Route
              path="/calculator"
              element={<TemporaryPage title="Cost Calculator" />}
            />

            <Route
              path="/saved-builds"
              element={<TemporaryPage title="Saved Builds" />}
            />

            <Route
              path="/print-queue"
              element={<TemporaryPage title="Print Queue" />}
            />

            <Route
              path="/shop"
              element={<TemporaryPage title="Shop" />}
            />

            <Route
              path="/profile"
              element={<TemporaryPage title="Profile" />}
            />
          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;