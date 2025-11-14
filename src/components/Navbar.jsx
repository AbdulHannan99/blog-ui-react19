// File: src/components/Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-3">
        <Link
    to="/blogs"
    className="font-bold text-lg hover:text-slate-300 transition-colors"
  >
    Blog Manager
  </Link>
        {isAuthenticated && (
          <>
            <Link to="/blogs" className="text-sm text-slate-200 hover:text-white">
              Blogs
            </Link>
            {currentUser?.role === "Admin" && (
              <Link to="/admin/users" className="text-sm text-slate-200 hover:text-white">
                Users
              </Link>
            )}
          </>
        )}
      </div>
      <div className="flex items-center gap-3">
        {isAuthenticated && currentUser && (
          <span className="text-xs md:text-sm text-slate-200">
            Logged in as <span className="font-semibold">{currentUser.username}</span> (
            {currentUser.role})
          </span>
        )}
        {isAuthenticated ? (
          <button
            onClick={handleLogout}
            className="text-xs md:text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded"
          >
            Logout
          </button>
        ) : (
          <Link
            to="/login"
            className="text-xs md:text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
