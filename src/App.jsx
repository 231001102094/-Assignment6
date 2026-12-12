
import React, { useState } from "react";
import {
  BrowserRouter, Routes, Route, Link, NavLink,
  Outlet, useNavigate, useParams, Navigate
} from "react-router-dom";
import "./App.css";

const initialTasks = [
  {
    id: "1",
    title: "Complete React Assignment",
    description: "Finish the React Router project.",
    priority: "High",
    category: "Academic",
    raised: new Date().toLocaleString(),
    due: "2026-08-28",
    status: "Pending"
  },
  {
    id: "2",
    title: "Read a Book",
    description: "Read 20 pages of a book.",
    priority: "Low",
    category: "Personal",
    raised: new Date().toLocaleString(),
    due: "2026-08-28",
    status: "Closed"
  }
];

function ProtectedRoute({ loggedIn }) {
  return loggedIn ? <Outlet /> : <Navigate to="/login" replace />;
}

function Header({ logout }) {
  return (
    <header>
      <h1>Task Manager</h1>
      <p>Manage Your Daily Tasks</p>
      <button className="logout" onClick={logout}>Logout</button>
    </header>
  );
}

function Navbar() {
  return (
    <nav>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/tasks">Tasks</NavLink>
      <NavLink to="/add-task">Add Task</NavLink>
      <NavLink to="/completed">Completed</NavLink>
    </nav>
  );
}

function Layout({ logout }) {
  return (
    <>
      <Header logout={logout} />
      <Navbar />
      <main><Outlet /></main>
      <footer>© 2026 Task Manager</footer>
    </>
  );
}

function Dashboard({ tasks }) {
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === "Pending").length;
  const completed = tasks.filter(t => t.status === "Closed").length;

  return (
    <section>
      <h2>Dashboard</h2>
      <div className="stats">
        <div>Total Tasks<h2>{total}</h2></div>
        <div>Pending Tasks<h2>{pending}</h2></div>
        <div>Completed Tasks<h2>{completed}</h2></div>
      </div>
      <Link className="btn" to="/add-task">+ Create New Task</Link>
    </section>
  );
}

function TaskCard({ task, onDelete, onComplete }) {
  return (
    <div className="task-card">
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      <p>Priority: <b>{task.priority}</b></p>
      <p>Category: {task.category}</p>
      <p>Due Date: {task.due}</p>
      <p>Status: <b>{task.status}</b></p>

      <Link className="btn" to={`/tasks/${task.id}`}>View Details</Link>

      {task.status !== "Closed" && (
        <button onClick={() => onComplete(task.id)}>Complete</button>
      )}

      <button className="delete"
        onClick={() => onDelete(task.id)}>Delete</button>
    </div>
  );
}

function Tasks({ tasks, onDelete, onComplete }) {
  const [filter, setFilter] = useState("All");

  const filtered = tasks.filter(task =>
    filter === "All" || task.status === filter ||
    task.priority === filter || task.category === filter
  );

  return (
    <section>
      <h2>All Tasks</h2>
      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option>All</option>
        <option>Raised</option>
        <option>Pending</option>
        <option>Closed</option>
        <option>High</option>
        <option>Medium</option>
        <option>Low</option>
        <option>Academic</option>
        <option>Personal</option>
      </select>

      <div className="task-list">
        {filtered.length ? filtered.map(task => (
          <TaskCard key={task.id} task={task}
            onDelete={onDelete} onComplete={onComplete} />
        )) : <p>No tasks found.</p>}
      </div>
    </section>
  );
}

function TaskForm({ onSave, initialTask }) {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialTask || {
    title: "",
    description: "",
    priority: "Medium",
    category: "Academic",
    due: "2026-08-28",
    status: "Raised"
  });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = e => {
    e.preventDefault();
    onSave(form);
    navigate("/tasks");
  };

  return (
    <section>
      <h2>{initialTask ? "Edit Task" : "Add New Task"}</h2>
      <form onSubmit={submit} className="task-form">
        <input name="title" placeholder="Task Header"
          value={form.title} onChange={handleChange} required />

        <textarea name="description" placeholder="Task Description"
          value={form.description} onChange={handleChange} required />

        <label>Priority</label>
        <select name="priority" value={form.priority}
          onChange={handleChange}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        <label>Category</label>
        <select name="category" value={form.category}
          onChange={handleChange}>
          <option>Academic</option>
          <option>Personal</option>
        </select>

        <label>Due Date</label>
        <input type="date" name="due" value={form.due}
          onChange={handleChange} required />

        <label>Status</label>
        <select name="status" value={form.status}
          onChange={handleChange}>
          <option>Raised</option>
          <option>Pending</option>
          <option>Closed</option>
        </select>

        <button type="submit">
          {initialTask ? "Update Task" : "Create Task"}
        </button>
      </form>
    </section>
  );
}

function AddTask({ onAdd }) {
  const save = form => onAdd({
    ...form,
    id: Date.now().toString(),
    raised: new Date().toLocaleString()
  });

  return <TaskForm onSave={save} />;
}

function TaskDetails({ tasks, onDelete, onComplete }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const task = tasks.find(t => t.id === id);

  if (!task) return <section>Task not found.</section>;

  return (
    <section className="details">
      <h2>{task.title}</h2>
      <p>Description: {task.description}</p>
      <p>Priority: {task.priority}</p>
      <p>Category: {task.category}</p>
      <p>Raised: {task.raised}</p>
      <p>Due Date: {task.due}</p>
      <p>Status: {task.status}</p>

      <Link className="btn" to={`/tasks/${task.id}/edit`}>Edit Task</Link>

      {task.status !== "Closed" && (
        <button onClick={() => {
          onComplete(task.id);
          navigate("/tasks");
        }}>Complete Task</button>
      )}

      <button className="delete" onClick={() => {
        onDelete(task.id);
        navigate("/tasks");
      }}>Delete Task</button>
    </section>
  );
}

function EditTask({ tasks, onUpdate }) {
  const { id } = useParams();
  const task = tasks.find(t => t.id === id);

  if (!task) return <section>Task not found.</section>;

  return (
    <TaskForm
      initialTask={task}
      onSave={form => onUpdate({ ...form, id: task.id, raised: task.raised })}
    />
  );
}

function Completed({ tasks, onDelete }) {
  const completed = tasks.filter(t => t.status === "Closed");

  return (
    <section>
      <h2>Completed Tasks</h2>
      <div className="task-list">
        {completed.length ? completed.map(task => (
          <TaskCard key={task.id} task={task}
            onDelete={onDelete} onComplete={() => {}} />
        )) : <p>No completed tasks yet.</p>}
      </div>
    </section>
  );
}

function Login({ onLogin }) {
  return (
    <div className="login">
      <h1>Task Manager Login</h1>
      <p>Welcome to your Task Manager</p>
      <button onClick={onLogin}>Continue as Demo User</button>
    </div>
  );
}

function AppContent() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [tasks, setTasks] = useState(initialTasks);

  const addTask = task => setTasks([...tasks, task]);

  const updateTask = updated =>
    setTasks(tasks.map(t => t.id === updated.id ? updated : t));

  const deleteTask = id =>
    setTasks(tasks.filter(t => t.id !== id));

  const completeTask = id =>
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, status: "Closed" } : t
    ));

  return (
    <Routes>
      <Route path="/login" element={
        loggedIn ? <Navigate to="/dashboard" /> :
          <Login onLogin={() => setLoggedIn(true)} />
      } />

      <Route element={<ProtectedRoute loggedIn={loggedIn} />}>
        <Route element={
          <Layout logout={() => setLoggedIn(false)} />
        }>
          <Route path="/" element={<Dashboard tasks={tasks} />} />
          <Route path="/dashboard" element={<Dashboard tasks={tasks} />} />
          <Route path="/tasks" element={
            <Tasks tasks={tasks} onDelete={deleteTask}
              onComplete={completeTask} />
          } />
          <Route path="/add-task" element={<AddTask onAdd={addTask} />} />
          <Route path="/tasks/:id" element={
            <TaskDetails tasks={tasks} onDelete={deleteTask}
              onComplete={completeTask} />
          } />
          <Route path="/tasks/:id/edit" element={
            <EditTask tasks={tasks} onUpdate={updateTask} />
          } />
          <Route path="/completed" element={
            <Completed tasks={tasks} onDelete={deleteTask} />
          } />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
