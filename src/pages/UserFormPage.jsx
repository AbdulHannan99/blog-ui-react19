// File: src/pages/UserFormPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function UserFormPage() {
  const { id } = useParams();
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [role, setRole] = useState("Viewer");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [password, setPassword] = useState(""); // only used in create mode

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Load existing user in edit mode
  useEffect(() => {
    if (!isEditMode) return;

    setLoading(true);
    axiosClient
      .get(`/users/${id}`)
      .then((res) => {
        const u = res.data;
        setUsername(u.username || "");
        setRole(u.role || "Viewer");
        setEmail(u.email || "");
        setIsActive(u.isActive);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load user.");
      })
      .finally(() => setLoading(false));
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (isEditMode) {
        const payload = { username, role, email, isActive };
        await axiosClient.put(`/users/${id}`, payload);
      } else {
        const payload = { username, password, role, email };
        await axiosClient.post("/users", payload);
      }

      navigate("/admin/users");
    } catch (err) {
      console.error(err);
      setError("Failed to save user. Please check inputs and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <p className="text-slate-600">Loading user...</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          {isEditMode ? "Edit User" : "Create User"}
        </h1>
        <button
          type="button"
          onClick={() => navigate("/admin/users")}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          ← Back to Users
        </button>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-white shadow rounded p-6 border border-slate-200">
        <div>
          <label className="block text-sm font-medium mb-1">Username</label>
          <input
            type="text"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        {!isEditMode && (
          <div>
            <label className="block text-sm font-medium mb-1">
              Password (initial)
            </label>
            <input
              type="password"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-slate-500">
              User can change it later via a separate flow (not implemented here).
            </p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Role</label>
          <select
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Admin">Admin</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>

        {isEditMode && (
          <div className="flex items-center gap-2">
            <input
              id="isActive"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="isActive" className="text-sm">
              Active
            </label>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate("/admin/users")}
            className="px-4 py-2 text-sm rounded border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-sm rounded bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submitting
              ? isEditMode
                ? "Saving..."
                : "Creating..."
              : isEditMode
              ? "Save Changes"
              : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
}
