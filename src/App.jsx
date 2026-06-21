import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

const defaultNotes = [
  {
    id: 1,
    title: "Morning Reflection",
    content: `# Morning Reflection

Today I want to focus on **consistency**.

I’ve started building my Obsidian Journal project in React.
The goal is to create a clean journaling space with a dark neon crystal theme.

## Things I want to add next
- Sidebar navigation
- Search notes
- Save notes locally
- Markdown support
- Better design polish
`,
    date: new Date().toLocaleString(),
  },
  {
    id: 2,
    title: "Ideas",
    content: `# App Ideas

- Build a journaling app with dark obsidian theme
- Add crystal logo branding
- Add markdown preview
- Add light/dark mode
`,
    date: new Date().toLocaleString(),
  },
];

function CrystalLogo({ lightMode }) {
  return (
    <div className={`logo-wrap ${lightMode ? "light" : "dark"}`}>
      <svg
        className="crystal-logo"
        viewBox="0 0 120 120"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="crystalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={lightMode ? "#7c3aed" : "#b388ff"} />
            <stop offset="50%" stopColor={lightMode ? "#38bdf8" : "#6ee7ff"} />
            <stop offset="100%" stopColor={lightMode ? "#c084fc" : "#e9d5ff"} />
          </linearGradient>

          <linearGradient id="innerGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.25)" />
          </linearGradient>

          <filter id="glow">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* crystal shadow */}
        <polygon
          points="60,8 100,35 88,88 60,110 32,88 20,35"
          fill="url(#crystalGrad)"
          opacity="0.16"
          filter="url(#glow)"
        />

        {/* outer crystal */}
        <polygon
          points="60,12 96,36 84,84 60,102 36,84 24,36"
          fill="url(#crystalGrad)"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="2"
          filter="url(#glow)"
        />

        {/* crystal facets */}
        <polygon
          points="60,12 60,102 36,84 24,36"
          fill="rgba(255,255,255,0.12)"
        />
        <polygon
          points="60,12 96,36 84,84 60,102"
          fill="rgba(255,255,255,0.06)"
        />
        <polygon
          points="24,36 60,48 96,36 60,12"
          fill="rgba(255,255,255,0.18)"
        />
        <polygon
          points="36,84 60,48 84,84 60,102"
          fill="rgba(255,255,255,0.10)"
        />

        {/* inner obsidian gem */}
        <polygon
          points="60,30 78,42 72,68 60,78 48,68 42,42"
          fill="rgba(10,12,22,0.72)"
          stroke="url(#innerGlow)"
          strokeWidth="1.5"
        />

        {/* sparkle */}
        <path
          d="M60 38 L62 44 L68 46 L62 48 L60 54 L58 48 L52 46 L58 44 Z"
          fill="rgba(255,255,255,0.95)"
          filter="url(#glow)"
        />
      </svg>
    </div>
  );
}

function App() {
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem("obsidian-journal-v7");
    return saved ? JSON.parse(saved) : defaultNotes;
  });

  const [selectedId, setSelectedId] = useState(() => {
    const saved = localStorage.getItem("obsidian-selected-note-v7");
    return saved ? Number(saved) : defaultNotes[0].id;
  });

  const [search, setSearch] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [lightMode, setLightMode] = useState(() => {
    const saved = localStorage.getItem("obsidian-theme-v7");
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem("obsidian-journal-v7", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("obsidian-selected-note-v7", selectedId);
  }, [selectedId]);

  useEffect(() => {
    localStorage.setItem("obsidian-theme-v7", JSON.stringify(lightMode));
  }, [lightMode]);

  const selectedNote =
    notes.find((note) => note.id === selectedId) || notes[0] || null;

  const filteredNotes = useMemo(() => {
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase())
    );
  }, [notes, search]);

  const createNewNote = () => {
    const newNote = {
      id: Date.now(),
      title: "Untitled Entry",
      content: "",
      date: new Date().toLocaleString(),
    };
    setNotes([newNote, ...notes]);
    setSelectedId(newNote.id);
    setPreviewMode(false);
  };

  const updateNoteContent = (value) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === selectedId
          ? {
              ...note,
              content: value,
              title: extractTitle(value) || "Untitled Entry",
              date: new Date().toLocaleString(),
            }
          : note
      )
    );
  };

  const deleteNote = (id) => {
    const filtered = notes.filter((note) => note.id !== id);
    setNotes(filtered);

    if (selectedId === id) {
      if (filtered.length > 0) {
        setSelectedId(filtered[0].id);
      } else {
        setSelectedId(null);
      }
    }
  };

  const currentWordCount = selectedNote
    ? selectedNote.content.trim()
      ? selectedNote.content.trim().split(/\s+/).length
      : 0
    : 0;

  return (
    <div className={`app ${lightMode ? "light-theme" : "dark-theme"}`}>
      {/* LEFT RAIL */}
      <aside className="sidebar">
        <div className="brand-card">
          <div className="brand-top">
            <CrystalLogo lightMode={lightMode} />
            <div>
              <h1>Obsidian Journal</h1>
              <p>Crystal thoughts, organized beautifully</p>
            </div>
          </div>

          <button
            className="theme-toggle"
            onClick={() => setLightMode((prev) => !prev)}
          >
            {lightMode ? "🌙 Dark Mode" : "☀ Light Mode"}
          </button>
        </div>

        <button className="new-note-btn" onClick={createNewNote}>
          + New Entry
        </button>

        <div className="search-wrap">
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="notes-list">
          {filteredNotes.length === 0 ? (
            <div className="empty-sidebar">
              <p>No matching notes found.</p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <div
                key={note.id}
                className={`note-card ${
                  selectedId === note.id ? "active-note" : ""
                }`}
                onClick={() => {
                  setSelectedId(note.id);
                  setPreviewMode(false);
                }}
              >
                <div className="note-accent" />
                <div className="note-card-top">
                  <h3>{note.title || "Untitled Entry"}</h3>
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNote(note.id);
                    }}
                    title="Delete note"
                  >
                    ×
                  </button>
                </div>
                <p>{note.content.slice(0, 70) || "Empty note..."}</p>
                <span>{note.date}</span>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* MAIN */}
      <main className="editor-panel">
        {selectedNote ? (
          <>
            <div className="editor-header">
              <div>
                <h2>{selectedNote.title || "Untitled Entry"}</h2>
                <div className="meta-row">
                  <span>{selectedNote.date}</span>
                  <span className="dot">•</span>
                  <span>{currentWordCount} words</span>
                  <span className="dot">•</span>
                  <span className="saved-pill">Saved</span>
                </div>
              </div>

              <div className="editor-actions">
                <button
                  className={!previewMode ? "mode-btn active" : "mode-btn"}
                  onClick={() => setPreviewMode(false)}
                >
                  Edit
                </button>
                <button
                  className={previewMode ? "mode-btn active" : "mode-btn"}
                  onClick={() => setPreviewMode(true)}
                >
                  Preview
                </button>
              </div>
            </div>

            {!previewMode && (
              <div className="toolbar">
                <button
                  onClick={() =>
                    updateNoteContent((selectedNote.content || "") + "\n# ")
                  }
                >
                  H1
                </button>
                <button
                  onClick={() =>
                    updateNoteContent((selectedNote.content || "") + "\n## ")
                  }
                >
                  H2
                </button>
                <button
                  onClick={() =>
                    updateNoteContent((selectedNote.content || "") + " **bold** ")
                  }
                >
                  B
                </button>
                <button
                  onClick={() =>
                    updateNoteContent((selectedNote.content || "") + " *italic* ")
                  }
                >
                  I
                </button>
                <button
                  onClick={() =>
                    updateNoteContent((selectedNote.content || "") + "\n- ")
                  }
                >
                  List
                </button>
                <button
                  onClick={() =>
                    updateNoteContent(
                      (selectedNote.content || "") + "\n```js\ncode here\n```\n"
                    )
                  }
                >
                  Code
                </button>
              </div>
            )}

            <div className="editor-body">
              {previewMode ? (
                <div className="markdown-preview">
                  <ReactMarkdown>
                    {selectedNote.content || "_Nothing to preview yet..._"}
                  </ReactMarkdown>
                </div>
              ) : (
                <textarea
                  value={selectedNote.content}
                  onChange={(e) => updateNoteContent(e.target.value)}
                  placeholder="Start writing your crystal thoughts..."
                />
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <CrystalLogo lightMode={lightMode} />
            <h2>Welcome to Obsidian Journal</h2>
            <p>Start writing your next thought, idea, plan, or reflection.</p>
            <button className="new-note-btn large" onClick={createNewNote}>
              + Create First Entry
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function extractTitle(content) {
  if (!content.trim()) return "Untitled Entry";

  const lines = content.split("\n");
  for (let line of lines) {
    const clean = line.replace(/^#+\s*/, "").trim();
    if (clean) return clean.slice(0, 32);
  }
  return "Untitled Entry";
}

export default App;