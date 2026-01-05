import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Login } from "./components/Login";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { DashboardLayout } from "./components/DashboardLayout";
import { Toaster } from "sonner";
import { useAuthStore } from "./store/auth";

function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardLayout />} />
          <Route path="/users" element={<DashboardLayout />} />
          <Route path="/users/:userId" element={<DashboardLayout />} />
          <Route path="/icons" element={<DashboardLayout />} />
          <Route path="/jobs" element={<DashboardLayout />} />
          <Route path="/transactions" element={<DashboardLayout />} />
          <Route path="/payouts" element={<DashboardLayout />} />
          <Route path="/reviews" element={<DashboardLayout />} />
          <Route path="/reports" element={<DashboardLayout />} />
          <Route path="/settings" element={<DashboardLayout />} />
          <Route path="/access" element={<DashboardLayout />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster position="top-center" />
    </BrowserRouter>
  );
}

export default App;
