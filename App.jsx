import { useEffect, useMemo, useState } from "react";
import { Check, Circle, ClipboardList, Plus, Search, Trash2, Pencil, X, CalendarDays, Sparkles } from "lucide-react";

const starterTasks = [
  { id: 1, title: "Plan the week ahead", category: "Personal", done: false, date: "Today" },
  { id: 2, title: "Finish React project UI", category: "Work", done: false, date: "Today" },
  { id: 3, title: "Read 20 pages", category: "Learning", done: true, date: "Yesterday" },
];

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <article className={`task ${task.done ? "task-done" : ""}`}>
      <button className="check-button" onClick={() => onToggle(task.id)} aria-label={task.done ? "Mark incomplete" : "Mark complete"}>
        {task.done ? <span className="checked"><Check size={15} /></span> : <Circle size={21} />}
      </button>
      <div className="task-copy">
        <p>{task.title}</p>
        <div className="task-meta"><span className={`category category-${task.category.toLowerCase()}`}>{task.category}</span><span><CalendarDays size={12} /> {task.date}</span></div>
      </div>
      <div className="task-actions">
        <button onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={16} /></button>
        <button className="delete-button" onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={16} /></button>
      </div>
    </article>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("taskly-tasks")) || starterTasks; }
    catch { return starterTasks; }
  });
  const [input, setInput] = useState("");
  const [category, setCategory] = useState("Personal");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => localStorage.setItem("taskly-tasks", JSON.stringify(tasks)), [tasks]);

  const completed = tasks.filter(t => t.done).length;
  const remaining = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === "All" || (filter === "Active" && !task.done) || (filter === "Completed" && task.done);
    return matchesFilter && task.title.toLowerCase().includes(search.toLowerCase());
  }), [tasks, filter, search]);

  function addTask(e) {
    e.preventDefault();
    const title = input.trim();
    if (!title) return;
    setTasks(current => [{ id: Date.now(), title, category, done: false, date: "Today" }, ...current]);
    setInput("");
  }
  function toggleTask(id) { setTasks(current => current.map(t => t.id === id ? { ...t, done: !t.done } : t)); }
  function deleteTask(id) { setTasks(current => current.filter(t => t.id !== id)); }
  function startEdit(task) { setEditingId(task.id); setEditText(task.title); }
  function saveEdit(id) {
    if (editText.trim()) setTasks(current => current.map(t => t.id === id ? { ...t, title: editText.trim() } : t));
    setEditingId(null);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon"><ClipboardList size={21} /></div><span>taskly<span className="brand-dot">.</span></span></div>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active"><span className="nav-symbol">▦</span> My tasks <span className="nav-count">{remaining}</span></button>
        <div className="side-label lists-label">TASK VIEWS</div>
        {["All", "Active", "Completed"].map((item, i) => <button key={item} className={`nav-item ${filter === item ? "selected" : ""}`} onClick={() => setFilter(item)}><span className="nav-symbol">{["◫", "◷", "✓"][i]}</span>{item}<span className="nav-count">{item === "All" ? tasks.length : item === "Active" ? remaining : completed}</span></button>)}
        <div className="sidebar-bottom"><div className="avatar">JD</div><div><strong>My workspace</strong><small>Personal account</small></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><span>Workspace <span className="crumb">/</span> My tasks</span><div className="today-pill"><span className="status-dot" /> Your day, organized</div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14} /> YOUR PRODUCTIVITY SPACE</div><h1>Good things start<br className="mobile-break" /> with a <span>plan.</span></h1><p className="subtitle">A little progress each day adds up to big results.</p></div><div className="date-card"><span>DECEMBER</span><strong>06</strong><small>SUNDAY · 2026</small></div></div>

          <div className="stats-grid">
            <div className="stat-card"><div className="stat-top"><span>Total tasks</span><span className="stat-icon purple">▤</span></div><strong>{tasks.length}</strong><small>In your workspace</small></div>
            <div className="stat-card"><div className="stat-top"><span>To do</span><span className="stat-icon orange">◷</span></div><strong>{remaining}</strong><small>Ready for your focus</small></div>
            <div className="stat-card"><div className="stat-top"><span>Completed</span><span className="stat-icon green">✓</span></div><strong>{completed}</strong><small>Look at you go!</small></div>
          </div>

          <section className="progress-card"><div className="progress-heading"><div><strong>Daily progress</strong><p>Every completed task is a win.</p></div><strong className="progress-number">{progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></section>

          <section className="tasks-section">
            <div className="section-heading"><div><h2>Your tasks</h2><p>Keep your priorities moving forward.</p></div><span className="task-total">{visibleTasks.length} tasks</span></div>
            <form className="add-form" onSubmit={addTask}><div className="add-input-wrap"><Plus size={19} /><input value={input} onChange={e => setInput(e.target.value)} placeholder="What needs to get done?" aria-label="New task" /><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Task category"><option>Personal</option><option>Work</option><option>Learning</option></select></div><button type="submit" className="add-button">Add task <Plus size={16} /></button></form>
            <div className="list-toolbar"><div className="filter-tabs">{["All", "Active", "Completed"].map(item => <button key={item} className={filter === item ? "tab-active" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div><label className="search-box"><Search size={15} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></label></div>
            <div className="task-list">
              {visibleTasks.length ? visibleTasks.map(task => editingId === task.id ? <form className="edit-row" key={task.id} onSubmit={e => { e.preventDefault(); saveEdit(task.id); }}><input autoFocus value={editText} onChange={e => setEditText(e.target.value)} /><button type="submit" aria-label="Save"><Check size={17} /></button><button type="button" onClick={() => setEditingId(null)} aria-label="Cancel"><X size={17} /></button></form> : <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} onEdit={startEdit} />) : <div className="empty-state"><div><ClipboardList size={25} /></div><strong>No tasks found</strong><p>Add a task or try a different search.</p></div>}
            </div>
            <div className="list-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><button onClick={() => setTasks(current => current.filter(t => !t.done))} disabled={!completed}>Clear completed</button></div>
          </section>
          <footer>Made for focused days <span>✦</span></footer>
        </div>
      </section>
    </main>
  );
}