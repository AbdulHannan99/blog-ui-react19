// File: src/pages/UserListPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function UserListPage() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const loadUsers = () => {
    setLoading(true);
    setError(null);
    axiosClient
      .get("/users")
      .then((res) => setUsers(res.data))
      .catch((err) => {
        console.error(err);
        setError("Failed to load users.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateClick = () => {
    navigate("/admin/users/new");
  };

  const handleEditClick = (id) => {
    navigate(`/admin/users/${id}/edit`);
  };

  const handleDeactivateClick = async (id) => {
    const confirm = window.confirm("Deactivate this user? (Soft delete)");
    if (!confirm) return;

    try {
      setProcessingId(id);
      await axiosClient.delete(`/users/${id}`);
      loadUsers();
    } catch (err) {
      console.error(err);
      alert("Failed to deactivate user.");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <p className="text-slate-600">Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Users (Admin only)</h1>
        <button
          onClick={handleCreateClick}
          className="bg-slate-900 text-white text-sm px-4 py-2 rounded hover:bg-slate-800"
        >
          + New User
        </button>
      </div>

      {users.length === 0 ? (
        <p className="text-slate-500">No users found.</p>
      ) : (
        <div className="bg-white shadow rounded border border-slate-200 overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">Id</th>
                <th className="px-3 py-2 text-left font-semibold">Username</th>
                <th className="px-3 py-2 text-left font-semibold">Role</th>
                <th className="px-3 py-2 text-left font-semibold">Email</th>
                <th className="px-3 py-2 text-left font-semibold">Active</th>
                <th className="px-3 py-2 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-200">
                  <td className="px-3 py-2">{u.id}</td>
                  <td className="px-3 py-2">{u.username}</td>
                  <td className="px-3 py-2">{u.role}</td>
                  <td className="px-3 py-2">{u.email || "-"}</td>
                  <td className="px-3 py-2">
                    {u.isActive ? (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs rounded bg-green-100 text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs rounded bg-slate-100 text-slate-500">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditClick(u.id)}
                        className="text-xs px-3 py-1 rounded bg-slate-100 text-slate-800 hover:bg-slate-200"
                      >
                        Edit
                      </button>
                      {u.isActive && (
                        <button
                          onClick={() => handleDeactivateClick(u.id)}
                          disabled={processingId === u.id}
                          className="text-xs px-3 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-60"
                        >
                          {processingId === u.id ? "Updating..." : "Deactivate"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
