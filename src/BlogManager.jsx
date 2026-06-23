import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  FileText,
  Stamp,
} from "lucide-react";

// ---- Design tokens -------------------------------------------------
// Paper: #F1EDE4 (warm, muted — not the cliché bright cream)
// Ink:   #232323 / #5B5650
// Stamp-draft:     #B8541F (rubber-stamp red-orange)
// Stamp-published: #3F6B4A (stamp green)
// Hairline: #C9C0AC
// Display face: Georgia-led serif stack · Utility face: monospace stack

const seedPosts = [
  {
    id: "p1",
    title: "Why Slow Mornings Make Better Writers",
    content:
      "I used to think productivity meant opening the laptop the second I woke up. After a year of tracking my best sentences against the time I wrote them, the pattern was obvious...\n\nThe first hour of the day, unhurried, produces work I rarely have to rewrite. The rest of this post walks through the small ritual I've built around that hour, and why I think most 'morning routine' advice gets the causation backwards.",
    status: "draft",
    createdAt: "2026-06-02",
    updatedAt: "2026-06-18",
  },
  {
    id: "p2",
    title: "A Field Guide to Freelance Contracts",
    content:
      "Every freelancer collects a few contract horror stories. Here are the five clauses I now read twice before signing anything, with plain-language examples of what they actually mean in practice.",
    status: "published",
    createdAt: "2026-05-11",
    updatedAt: "2026-05-14",
  },
  {
    id: "p3",
    title: "Notes on Rejection (Draft, Unfinished)",
    content:
      "Still figuring out the shape of this one. Rough thesis: rejection letters are a genre of their own, and the good ones are a kind of editing feedback in disguise.",
    status: "draft",
    createdAt: "2026-06-15",
    updatedAt: "2026-06-21",
  },
];

function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function Stamp_({ status }) {
  const isPublished = status === "published";
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 border-2 rounded-sm select-none"
      style={{
        borderColor: isPublished ? "#3F6B4A" : "#B8541F",
        color: isPublished ? "#3F6B4A" : "#B8541F",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: "10px",
        letterSpacing: "0.12em",
        fontWeight: 700,
        transform: isPublished ? "rotate(-2deg)" : "rotate(-3deg)",
        opacity: 0.85,
        mixBlendMode: "multiply",
      }}
    >
      <Stamp size={10} strokeWidth={2.5} />
      {isPublished ? "PUBLISHED" : "DRAFT"}
    </span>
  );
}

export default function BlogManager() {
  const [posts, setPosts] = useState(seedPosts);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(seedPosts[0]?.id ?? null);
  const [mode, setMode] = useState("detail"); // "detail" | "edit"
  const [draftForm, setDraftForm] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)
    );
  }, [posts, query]);

  const selected = posts.find((p) => p.id === selectedId) || null;

  function selectPost(id) {
    setSelectedId(id);
    setMode("detail");
    setConfirmDeleteId(null);
  }

  function startNewPost() {
    const id = "p" + Math.random().toString(36).slice(2, 9);
    setDraftForm({
      id,
      title: "",
      content: "",
      status: "draft",
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      isNew: true,
    });
    setSelectedId(id);
    setMode("edit");
  }

  function startEdit(post) {
    setDraftForm({ ...post, isNew: false });
    setMode("edit");
  }

  function saveDraftForm() {
    if (!draftForm.title.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    setPosts((prev) => {
      const exists = prev.some((p) => p.id === draftForm.id);
      const cleaned = { ...draftForm, updatedAt: today };
      delete cleaned.isNew;
      if (exists) {
        return prev.map((p) => (p.id === draftForm.id ? cleaned : p));
      }
      return [cleaned, ...prev];
    });
    setSelectedId(draftForm.id);
    setMode("detail");
    setDraftForm(null);
  }

  function cancelEdit() {
    setDraftForm(null);
    if (posts.some((p) => p.id === selectedId)) {
      setMode("detail");
    } else {
      setSelectedId(posts[0]?.id ?? null);
      setMode("detail");
    }
  }

  function deletePost(id) {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    if (selectedId === id) {
      const remaining = posts.filter((p) => p.id !== id);
      setSelectedId(remaining[0]?.id ?? null);
      setMode("detail");
    }
  }

  function toggleStatus(post) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              status: p.status === "draft" ? "published" : "draft",
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : p
      )
    );
  }

  return (
    <div
      className="w-full h-full min-h-[640px] flex"
      style={{
        background: "#F1EDE4",
        color: "#232323",
        fontFamily:
          "ui-sans-serif, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
      }}
    >
      {/* ---------------- Left: list panel ---------------- */}
      <div
        className="flex flex-col"
        style={{
          width: "340px",
          minWidth: "300px",
          borderRight: "1px solid #C9C0AC",
        }}
      >
        <div className="px-5 pt-5 pb-4" style={{ borderBottom: "1px solid #C9C0AC" }}>
          <h1
            style={{
              fontFamily: "Georgia, 'Iowan Old Style', serif",
              fontSize: "22px",
              fontWeight: 700,
              letterSpacing: "-0.01em",
            }}
          >
            The Desk
          </h1>
          <p
            style={{
              fontSize: "11px",
              color: "#5B5650",
              fontFamily: "ui-monospace, Menlo, monospace",
              letterSpacing: "0.04em",
              marginTop: "2px",
            }}
          >
            {posts.length} {posts.length === 1 ? "MANUSCRIPT" : "MANUSCRIPTS"} ON FILE
          </p>

          <div className="relative mt-4">
            <Search
              size={15}
              style={{ position: "absolute", left: "10px", top: "10px", color: "#5B5650" }}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              className="w-full outline-none"
              style={{
                background: "#FFFDF9",
                border: "1px solid #C9C0AC",
                borderRadius: "4px",
                padding: "8px 10px 8px 32px",
                fontSize: "13px",
                color: "#232323",
              }}
            />
          </div>

          <button
            onClick={startNewPost}
            className="w-full mt-3 flex items-center justify-center gap-2"
            style={{
              background: "#232323",
              color: "#F1EDE4",
              borderRadius: "4px",
              padding: "9px 0",
              fontSize: "13px",
              fontWeight: 600,
              letterSpacing: "0.02em",
            }}
          >
            <Plus size={15} /> New post
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <FileText size={22} style={{ color: "#C9C0AC", margin: "0 auto" }} />
              <p style={{ fontSize: "13px", color: "#5B5650", marginTop: "10px" }}>
                {query
                  ? "No posts match that search."
                  : "No posts yet — start your first draft."}
              </p>
            </div>
          ) : (
            filtered.map((post) => {
              const isActive = post.id === selectedId;
              return (
                <button
                  key={post.id}
                  onClick={() => selectPost(post.id)}
                  className="w-full text-left px-5 py-4 block"
                  style={{
                    borderBottom: "1px solid #E2DBC8",
                    background: isActive ? "#FFFDF9" : "transparent",
                    borderLeft: isActive
                      ? "3px solid #232323"
                      : "3px solid transparent",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      style={{
                        fontFamily: "Georgia, 'Iowan Old Style', serif",
                        fontSize: "15px",
                        fontWeight: 600,
                        lineHeight: 1.3,
                      }}
                    >
                      {post.title || "Untitled"}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#5B5650",
                      marginTop: "4px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {post.content || "No content yet."}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <Stamp_ status={post.status} />
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#8A8378",
                        fontFamily: "ui-monospace, Menlo, monospace",
                      }}
                    >
                      {formatDate(post.updatedAt)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ---------------- Right: detail / editor panel ---------------- */}
      <div className="flex-1 overflow-y-auto">
        {mode === "edit" && draftForm ? (
          <div className="px-10 py-8 max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  color: "#5B5650",
                }}
              >
                {draftForm.isNew ? "New manuscript" : "Editing"}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={cancelEdit}
                  className="flex items-center gap-1 px-3 py-1.5"
                  style={{
                    fontSize: "12px",
                    color: "#5B5650",
                    border: "1px solid #C9C0AC",
                    borderRadius: "4px",
                  }}
                >
                  <X size={13} /> Cancel
                </button>
                <button
                  onClick={saveDraftForm}
                  disabled={!draftForm.title.trim()}
                  className="flex items-center gap-1 px-3 py-1.5"
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#F1EDE4",
                    background: draftForm.title.trim() ? "#232323" : "#A8A192",
                    borderRadius: "4px",
                  }}
                >
                  <Check size={13} /> Save
                </button>
              </div>
            </div>

            <input
              value={draftForm.title}
              onChange={(e) =>
                setDraftForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Post title"
              className="w-full outline-none mb-4"
              style={{
                fontFamily: "Georgia, 'Iowan Old Style', serif",
                fontSize: "28px",
                fontWeight: 700,
                background: "transparent",
                borderBottom: "2px solid #C9C0AC",
                paddingBottom: "8px",
                color: "#232323",
              }}
            />

            <textarea
              value={draftForm.content}
              onChange={(e) =>
                setDraftForm((f) => ({ ...f, content: e.target.value }))
              }
              placeholder="Start writing..."
              rows={14}
              className="w-full outline-none resize-none"
              style={{
                fontSize: "15px",
                lineHeight: 1.7,
                background: "#FFFDF9",
                border: "1px solid #C9C0AC",
                borderRadius: "4px",
                padding: "14px",
                color: "#232323",
              }}
            />

            <div className="flex items-center gap-3 mt-4">
              <span style={{ fontSize: "12px", color: "#5B5650" }}>Status:</span>
              <button
                onClick={() =>
                  setDraftForm((f) => ({
                    ...f,
                    status: f.status === "draft" ? "published" : "draft",
                  }))
                }
              >
                <Stamp_ status={draftForm.status} />
              </button>
              <span
                style={{
                  fontSize: "11px",
                  color: "#8A8378",
                  fontFamily: "ui-monospace, Menlo, monospace",
                }}
              >
                {wordCount(draftForm.content)} words
              </span>
            </div>
          </div>
        ) : selected ? (
          <div className="px-10 py-8 max-w-2xl">
            <div className="flex items-center justify-between mb-5">
              <Stamp_ status={selected.status} />
              <div className="flex gap-2">
                <button
                  onClick={() => toggleStatus(selected)}
                  className="px-3 py-1.5"
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    border: "1px solid #232323",
                    borderRadius: "4px",
                  }}
                >
                  {selected.status === "draft" ? "Publish" : "Move to draft"}
                </button>
                <button
                  onClick={() => startEdit(selected)}
                  className="flex items-center gap-1 px-3 py-1.5"
                  style={{
                    fontSize: "12px",
                    border: "1px solid #C9C0AC",
                    borderRadius: "4px",
                  }}
                >
                  <Pencil size={13} /> Edit
                </button>
                {confirmDeleteId === selected.id ? (
                  <button
                    onClick={() => deletePost(selected.id)}
                    className="flex items-center gap-1 px-3 py-1.5"
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#fff",
                      background: "#B8541F",
                      borderRadius: "4px",
                    }}
                  >
                    Confirm delete
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(selected.id)}
                    className="flex items-center gap-1 px-3 py-1.5"
                    style={{
                      fontSize: "12px",
                      color: "#B8541F",
                      border: "1px solid #C9C0AC",
                      borderRadius: "4px",
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
              </div>
            </div>

            <h1
              style={{
                fontFamily: "Georgia, 'Iowan Old Style', serif",
                fontSize: "32px",
                fontWeight: 700,
                lineHeight: 1.2,
                marginBottom: "8px",
              }}
            >
              {selected.title || "Untitled"}
            </h1>

            <p
              style={{
                fontSize: "12px",
                color: "#8A8378",
                fontFamily: "ui-monospace, Menlo, monospace",
                marginBottom: "24px",
                letterSpacing: "0.02em",
              }}
            >
              CREATED {formatDate(selected.createdAt)} · UPDATED{" "}
              {formatDate(selected.updatedAt)} · {wordCount(selected.content)} WORDS
            </p>

            <div
              style={{
                fontSize: "16px",
                lineHeight: 1.8,
                color: "#232323",
                whiteSpace: "pre-wrap",
              }}
            >
              {selected.content || (
                <span style={{ color: "#8A8378", fontStyle: "italic" }}>
                  This post has no content yet. Click Edit to start writing.
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-10">
            <FileText size={28} style={{ color: "#C9C0AC" }} />
            <p style={{ fontSize: "14px", color: "#5B5650", marginTop: "12px" }}>
              Select a post from the left, or start a new one.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
