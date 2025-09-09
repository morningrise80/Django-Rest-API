import React from "react";
import "../styles/Note.css";

function Note({ note, onDelete }) {
  const formattedDate = new Date(note.created_at).toLocaleDateString("en-CA");

  return (
    <div className="card note-card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="card-title mb-1 note-title">{note.title}</h5>
          <span className="badge text-bg-light note-date">{formattedDate}</span>
        </div>

        <p className="card-text note-content">{note.content}</p>

        <div className="d-flex justify-content-end">
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={() => onDelete(note.id)}
            aria-label={`Delete note ${note.title}`}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default Note;
