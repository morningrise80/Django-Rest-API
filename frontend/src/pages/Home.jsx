import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Note from "../components/Note";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";
import "../styles/Home.css";

function Home() {
  const [notes, setNotes] = useState([]);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alertMsg, setAlertMsg] = useState("");
  const [alertType, setAlertType] = useState("success");
  const navigate = useNavigate();

  useEffect(() => {
    getNotes();
  }, []);

  const getNotes = () => {
    setLoadingNotes(true);
    api
      .get("/api/notes/")
      .then((res) => res.data)
      .then((data) => setNotes(data))
      .catch((err) => {
        setAlertType("danger");
        setAlertMsg(err?.response?.data?.detail || "Failed to load notes.");
      })
      .finally(() => setLoadingNotes(false));
  };

  const deleteNote = (id) => {
    api
      .delete(`/api/notes/delete/${id}/`)
      .then((res) => {
        if (res.status === 204) {
          setAlertType("success");
          setAlertMsg("Note deleted.");
        } else {
          setAlertType("warning");
          setAlertMsg("Failed to delete note.");
        }
        getNotes();
      })
      .catch((error) => {
        setAlertType("danger");
        setAlertMsg(error?.response?.data?.detail || "Delete failed.");
      });
  };

  const createNote = (e) => {
    e.preventDefault();
    setSaving(true);
    setAlertMsg("");

    api
      .post("/api/notes/", { content, title })
      .then((res) => {
        if (res.status === 201) {
          setAlertType("success");
          setAlertMsg("Note created.");
          setTitle("");
          setContent("");
          getNotes();
        } else {
          setAlertType("warning");
          setAlertMsg("Failed to create note.");
        }
      })
      .catch((err) => {
        const data = err?.response?.data;
        const msg =
          typeof data === "string"
            ? data
            : data?.detail ||
              Object.entries(data || {})
                .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
                .join("\n") ||
              "Create failed.";
        setAlertType("danger");
        setAlertMsg(msg);
      })
      .finally(() => setSaving(false));
  };

  const handleLogout = async () => {
    const refresh = localStorage.getItem(REFRESH_TOKEN);

    try {
      // Call your backend to blacklist the refresh token (if available)
      if (refresh) {
        await api.post("/api/logout/", { refresh });
      }
    } catch (e) {
      // Even if server-side logout fails, still clear locally.
    } finally {
      // If you set an Authorization header on your Axios instance, clear it too.
      if (api?.defaults?.headers?.common?.Authorization) {
        delete api.defaults.headers.common.Authorization;
      }

      localStorage.removeItem(ACCESS_TOKEN);
      localStorage.removeItem(REFRESH_TOKEN);
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="home-wrapper">
      {/* Top bar with Logout */}
      <nav className="navbar navbar-light bg-white shadow-sm sticky-top">
        <div className="container">
          <span className="navbar-brand fw-semibold">Notes</span>
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={handleLogout}
            aria-label="Log out"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container py-4">
        {alertMsg && (
          <div
            className={`alert alert-${alertType} alert-dismissible fade show`}
            role="alert"
          >
            {alertMsg}
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setAlertMsg("")}
            />
          </div>
        )}

        <div className="row g-4">
          {/* Notes list */}
          <div className="col-lg-8">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h2 className="h4 mb-0">Your Notes</h2>
              {loadingNotes && (
                <div
                  className="spinner-border spinner-border-sm"
                  role="status"
                  aria-hidden="true"
                />
              )}
            </div>

            {notes.length === 0 && !loadingNotes ? (
              <div className="card shadow-sm empty-card">
                <div className="card-body text-center text-muted">
                  No notes yet. Create your first note →
                </div>
              </div>
            ) : (
              <div className="vstack gap-3">
                {notes.map((note) => (
                  <Note note={note} onDelete={deleteNote} key={note.id} />
                ))}
              </div>
            )}
          </div>

          {/* Create note form */}
          <div className="col-lg-4">
            <div className="card shadow-sm create-card">
              <div className="card-body">
                <h3 className="h5 mb-3">Create a Note</h3>
                <form
                  onSubmit={createNote}
                  className="needs-validation"
                  noValidate
                >
                  <div className="mb-3">
                    <label htmlFor="title" className="form-label">
                      Title
                    </label>
                    <input
                      id="title"
                      type="text"
                      className="form-control"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter title"
                    />
                  </div>

                  <div className="mb-4">
                    <label htmlFor="content" className="form-label">
                      Content
                    </label>
                    <textarea
                      id="content"
                      className="form-control"
                      rows={5}
                      required
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your note..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    disabled={saving}
                  >
                    {saving && (
                      <span
                        className="spinner-border spinner-border-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span>Submit</span>
                  </button>
                </form>
              </div>
            </div>

            <div className="card shadow-sm mt-3">
              <div className="card-body small text-muted">
                <strong>Tip:</strong> Click “Delete” on a note card to remove
                it. Dates are in Canadian format (YYYY-MM-DD).
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
