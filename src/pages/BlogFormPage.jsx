// File: src/pages/BlogFormPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function BlogFormPage() {
  const { id } = useParams(); // present only for edit route
  const isEditMode = !!id;
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Load existing blog for edit mode
  useEffect(() => {
    if (!isEditMode) return;

    setLoading(true);
    axiosClient
      .get(`/blogs/${id}`)
      .then((res) => {
        const blog = res.data;
        setTitle(blog.title || "");
        setContent(blog.content || "");
        setIsPublished(blog.isPublished);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load blog.");
      })
      .finally(() => setLoading(false));
  }, [id, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = { title, content, isPublished };

    try {
      if (isEditMode) {
        await axiosClient.put(`/blogs/${id}`, payload);
      } else {
        await axiosClient.post("/blogs", payload);
      }
      navigate("/blogs");
    } catch (err) {
      console.error(err);
      setError("Failed to save blog. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4">
        <p className="text-slate-600">Loading blog...</p>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">
          {isEditMode ? "Edit Blog" : "Create Blog"}
        </h1>
        <button
          type="button"
          onClick={() => navigate("/blogs")}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          ← Back to Blogs
        </button>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 bg-white shadow rounded p-6 border border-slate-200">
        <div>
          <label className="block text-sm font-medium mb-1">Title</label>
          <input
            type="text"
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Content</label>
          <textarea
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm min-h-[160px] focus:outline-none focus:ring-2 focus:ring-slate-500"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="isPublished"
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="isPublished" className="text-sm">
            Published
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => navigate("/blogs")}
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
              : "Create Blog"}
          </button>
        </div>
      </form>
    </div>
  );
}
