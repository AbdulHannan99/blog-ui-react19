// File: src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import BlogListPage from "./pages/BlogListPage";
import UserListPage from "./pages/UserListPage";
import BlogFormPage from "./pages/BlogFormPage";      // <-- add this
import UserFormPage from "./pages/UserFormPage";      // <-- we’ll add next

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              {/* Authenticated (Admin + Viewer) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Navigate to="/blogs" replace />} />
                <Route path="/blogs" element={<BlogListPage />} />
              </Route>

              {/* Admin-only */}
              <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
                {/* Blog Admin */}
                <Route path="/blogs/new" element={<BlogFormPage />} />
                <Route path="/blogs/:id/edit" element={<BlogFormPage />} />

                {/* User Admin */}
                <Route path="/admin/users" element={<UserListPage />} />
                <Route path="/admin/users/new" element={<UserFormPage />} />
                <Route path="/admin/users/:id/edit" element={<UserFormPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/blogs" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
