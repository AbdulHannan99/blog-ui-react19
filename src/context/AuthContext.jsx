// File: src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authToken, setAuthToken] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true); // for initial load
  const [error, setError] = useState(null);

  // Load token from localStorage on app start
  useEffect(() => {
    const storedToken = localStorage.getItem("authToken");
    if (storedToken) {
      setAuthToken(storedToken);
      // Try to fetch current user
      axiosClient
        .get("/auth/me", {
          headers: { Authorization: `Bearer ${storedToken}` },
        })
        .then((res) => {
          setCurrentUser(res.data);
        })
        .catch(() => {
          // token invalid/expired, clear it
          localStorage.removeItem("authToken");
          setAuthToken(null);
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    setError(null);
    try {
      const response = await axiosClient.post("/auth/login", {
        username,
        password,
      });

      const { token, userId, username: name, role } = response.data;

      localStorage.setItem("authToken", token);
      setAuthToken(token);
      setCurrentUser({ userId, username: name, role });

      return { success: true };
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid username or password.");
      return { success: false, message: "Invalid username or password." };
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setAuthToken(null);
    setCurrentUser(null);
  };

  const value = {
    authToken,
    currentUser,
    loading,
    error,
    login,
    logout,
    isAuthenticated: !!authToken && !!currentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
