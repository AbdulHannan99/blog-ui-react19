// File: src/pages/BlogListPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function BlogListPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const isAdmin = currentUser?.role === "Admin";

  const loadBlogs = () => {
    setLoading(true);
    setError(null);
    axiosClient
      .get("/blogs")
      .then((res) => {
        setBlogs(res.data);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load blogs.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const handleCreateClick = () => {
    navigate("/blogs/new");
  };

  const handleEditClick = (id) => {
    navigate(`/blogs/${id}/edit`);
  };

  const handleDeleteClick = async (id) => {
    const confirm = window.confirm("Are you sure you want to delete this blog?");
    if (!confirm) return;

    try {
      setDeletingId(id);
      await axiosClient.delete(`/blogs/${id}`);
      loadBlogs();
    } catch (err) {
      console.error(err);
      alert("Failed to delete blog.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <p className="text-slate-600">Loading blogs...</p>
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
        <div>
          <h1 className="text-2xl font-bold">Blogs</h1>
          <p className="text-xs text-slate-500 mt-1">
            Role: <span className="font-semibold">{currentUser?.role}</span>
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={handleCreateClick}
            className="bg-slate-900 text-white text-sm px-4 py-2 rounded hover:bg-slate-800"
          >
            + New Blog
          </button>
        )}
      </div>

      {blogs.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded p-6 text-center text-slate-500">
          No blogs yet. {isAdmin ? "Create the first blog." : "Check back later."}
        </div>
      ) : (
        <div className="space-y-4">
          {blogs.map((blog) => (
            <article
              key={blog.id}
              className="bg-white shadow rounded p-4 border border-slate-200"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-semibold mb-1">{blog.title}</h2>
                  <p className="text-xs text-slate-500 mb-2">
                    By {blog.authorUsername} ·{" "}
                    {blog.isPublished ? "Published" : "Draft"}
                  </p>
                  <p className="text-sm text-slate-700">
                    {blog.content.length > 240
                      ? blog.content.slice(0, 240) + "..."
                      : blog.content}
                  </p>
                </div>
                {isAdmin && (
                  <div className="flex flex-col gap-2 ml-2">
                    <button
                      onClick={() => handleEditClick(blog.id)}
                      className="text-xs px-3 py-1 rounded bg-slate-100 text-slate-800 hover:bg-slate-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(blog.id)}
                      disabled={deletingId === blog.id}
                      className="text-xs px-3 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-60"
                    >
                      {deletingId === blog.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
