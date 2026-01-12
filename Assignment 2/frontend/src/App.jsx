import { useState, useEffect } from "react";
import { Rnd } from "react-rnd";
import "./App.css";

export default function App() {
  const [pages, setPages] = useState([
    { id: 1, name: "Page 1", widgets: [] },
  ]);
  const [activePageId, setActivePageId] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const activePage = pages.find(p => p.id === activePageId);

  // ---------- LOAD ----------

  useEffect(() => {
    console.log("Loading")
    fetch(`${import.meta.env.BASE_URL}/api/pages`)
      .then(res => res.json())
      .then(setPages);
  }, []);

  // ---------- SAVE ----------
  const savePages = () => {
    console.log("Saving In Progress")
    fetch(`${import.meta.env.BASE_URL}/api/pages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: activePage.id,
        page_name: activePage.name,
        widgets: activePage.widgets,
      }),
    });
    alert("Saved successfully ✅");
  };

  // ---------- PAGE ----------
  const addPage = () => {
    const id = Date.now();
    setPages([...pages, { id, name: `Page ${pages.length + 1}`, widgets: [] }]);
    setActivePageId(id);
  };

  // ---------- WIDGET HELPERS ----------
  const updateWidgets = (widgets) => {
    setPages(pages.map(p =>
      p.id === activePageId ? { ...p, widgets } : p
    ));
  };

  const addText = () => {
    updateWidgets([
      ...activePage.widgets,
      {
        id: Date.now(),
        type: "text",
        x: 80,
        y: 80,
        width: 200,
        height: 60,
        text: "Double click to edit",
        styles: { fontSize: 16, bold: false, color: "#000" },
      },
    ]);
  };

  const addImage = (file) => {
    const url = URL.createObjectURL(file);
    updateWidgets([
      ...activePage.widgets,
      {
        id: Date.now(),
        type: "image",
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        src: url,
      },
    ]);
  };

  const addGraph = () => {
    updateWidgets([
      ...activePage.widgets,
      {
        id: Date.now(),
        type: "graph",
        x: 120,
        y: 120,
        width: 250,
        height: 180,
        data: [40, 80, 60, 100],
      },
    ]);
  };

  const updateWidget = (id, updates) => {
    updateWidgets(
      activePage.widgets.map(w => (w.id === id ? { ...w, ...updates } : w))
    );
  };

  const deleteWidget = (id) => {
    updateWidgets(activePage.widgets.filter(w => w.id !== id));
    setSelectedId(null);
    setEditingId(null);
  };

  // ---------- DELETE KEY ----------
  useEffect(() => {
    const key = e => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && !editingId) {
        deleteWidget(selectedId);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [selectedId, editingId]);

  return (
    <div className="h-screen flex">
      {/* ---------- SIDEBAR ---------- */}
      <div className="w-1/4 bg-gray-100 p-3 border-r">
        <h1 className="text-xl font-bold text-center mb-4">Dynamic Builder</h1>

        <div className="flex flex-col gap-2 mb-4 items-center justify-around h-1/5 ">
          <button onClick={addText} className="tool hover:bg-gray-200 px-2 py-1 w-full rounded">➕ Text</button>

          <label className="tool hover:bg-gray-200 px-2 py-1 w-full rounded cursor-pointer flex justify-center">
            🖼 Image
            <input type="file" hidden accept="image/*"
              onChange={e => addImage(e.target.files[0])} />
          </label>

          <button onClick={addGraph} className="tool hover:bg-gray-200 px-2 py-1 w-full rounded">📊 Graph</button>
        </div>

        <div className="border-t pt-3">
          <h2 className="font-semibold mb-2">Pages</h2>
          {pages.map(p => (
            <div
              key={p.id}
              onClick={() => setActivePageId(p.id)}
              className={`px-2 py-1 rounded cursor-pointer ${p.id === activePageId ? "bg-blue-200" : "hover:bg-gray-200"
                }`}
            >
              {p.name}
            </div>
          ))}
          <button onClick={addPage} className="tool mt-2">➕ New Page</button>
        </div>

        <button onClick={savePages} className="tool bg-green-500 hover:bg-green-700 text-white mt-4 w-full px-2 py-1 rounded">
          💾 Save
        </button>
      </div>

      {/* ---------- CANVAS ---------- */}
      <div className="w-3/4 p-3">
        <div
          className="border h-full rounded relative"
          onMouseDown={() => { setSelectedId(null); setEditingId(null); }}
        >
          {activePage.widgets.map(w => (
            <Rnd
              key={w.id}
              bounds="parent"
              size={{ width: w.width, height: w.height }}
              position={{ x: w.x, y: w.y }}
              onDragStop={(e, d) => updateWidget(w.id, { x: d.x, y: d.y })}
              onResizeStop={(e, dir, ref, delta, pos) =>
                updateWidget(w.id, {
                  width: ref.offsetWidth,
                  height: ref.offsetHeight,
                  ...pos,
                })
              }
              onMouseDown={e => {
                e.stopPropagation();
                setSelectedId(w.id);
              }}
              style={{
                border: selectedId === w.id ? "1px solid blue" : "none",
              }}
            >
              {w.type === "text" && (
                <TextBlock {...{ widget: w, selectedId, editingId, setEditingId, updateWidget, deleteWidget }} />
              )}
              {w.type === "image" && (
                <img src={w.src} className="w-full h-full object-contain" />
              )}
              {w.type === "graph" && <GraphBlock data={w.data} />}
            </Rnd>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- TEXT ----------
function TextBlock({ widget, selectedId, editingId, setEditingId, updateWidget, deleteWidget }) {
  const { fontSize = 16, bold = false, color = "#000" } = widget.styles || {};
  const selected = selectedId === widget.id;

  return (
    <div className="w-full h-full relative">
      {selected && !editingId && (
        <div className="absolute -top-10 bg-white border shadow flex gap-1 p-1">
          <button onClick={() => updateWidget(widget.id, { styles: { ...widget.styles, bold: !bold } })}>B</button>
          <button onClick={() => deleteWidget(widget.id)}>🗑</button>
        </div>
      )}

      {editingId === widget.id ? (
        <textarea
          autoFocus
          className="w-full h-full outline-none"
          value={widget.text}
          onChange={e => updateWidget(widget.id, { text: e.target.value })}
          onBlur={() => setEditingId(null)}
        />
      ) : (
        <div
          onDoubleClick={() => setEditingId(widget.id)}
          style={{ fontSize, fontWeight: bold ? "bold" : "normal", color }}
        >
          {widget.text}
        </div>
      )}
    </div>
  );
}

// ---------- GRAPH ----------
function GraphBlock({ data }) {
  return (
    <div className="w-full h-full flex items-end gap-2 p-2 bg-gray-50">
      {data.map((v, i) => (
        <div
          key={i}
          className="bg-blue-500 w-full"
          style={{ height: `${v}%` }}
        />
      ))}
    </div>
  );
}
