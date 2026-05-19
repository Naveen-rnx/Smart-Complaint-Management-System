import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Search,
  Send,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { api } from "./api.js";

const emptyComplaint = {
  title: "",
  description: ""
};

function App() {
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [complaintForm, setComplaintForm] = useState(emptyComplaint);
  const [complaints, setComplaints] = useState([]);
  const [trackingId, setTrackingId] = useState("");
  const [trackedComplaint, setTrackedComplaint] = useState(null);
  const [aiPreview, setAiPreview] = useState(null);
  const [status, setStatus] = useState("Ready");

  const stats = useMemo(() => {
    return {
      total: complaints.length,
      open: complaints.filter((item) => !["Resolved", "Closed"].includes(item.status)).length,
      urgent: complaints.filter((item) => ["High", "Critical"].includes(item.priority)).length
    };
  }, [complaints]);

  async function loadComplaints() {
    if (!localStorage.getItem("token")) return;
    const data = await api.getComplaints();
    setComplaints(data);
  }

  useEffect(() => {
    loadComplaints().catch((error) => setStatus(error.message));
  }, []);

  function saveSession(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  }

  async function handleAuth(event) {
    event.preventDefault();
    setStatus(authMode === "login" ? "Signing in..." : "Creating account...");

    try {
      const data =
        authMode === "login"
          ? await api.login({ email: authForm.email, password: authForm.password })
          : await api.register(authForm);
      saveSession(data);
      setStatus("Authenticated.");
      await loadComplaints();
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleAiPreview() {
    if (!complaintForm.title || !complaintForm.description) {
      setStatus("Enter title and description first.");
      return;
    }

    setStatus("Analyzing complaint...");
    try {
      const data = await api.classifyComplaint(complaintForm);
      setAiPreview(data.recommendation || data.result);
      setStatus("AI analysis ready.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleCreateComplaint(event) {
    event.preventDefault();
    setStatus("Registering complaint...");

    try {
      const complaint = await api.createComplaint(complaintForm);
      setComplaintForm(emptyComplaint);
      setAiPreview(null);
      setStatus(`Complaint registered: ${complaint.trackingId}`);
      await loadComplaints();
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleTrack(event) {
    event.preventDefault();
    setStatus("Tracking complaint...");

    try {
      const data = await api.trackComplaint(trackingId.trim());
      setTrackedComplaint(data);
      setStatus("Tracking details loaded.");
    } catch (error) {
      setTrackedComplaint(null);
      setStatus(error.message);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setComplaints([]);
    setStatus("Signed out.");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Driven Full Stack Development</p>
          <h1>Smart Complaint Management System</h1>
        </div>
        <div className="top-actions">
          <span className="status-pill">{status}</span>
          {user && (
            <button type="button" className="ghost-button" onClick={logout}>
              <LogOut size={18} />
              Sign Out
            </button>
          )}
        </div>
      </header>

      {!user ? (
        <section className="auth-layout">
          <form className="panel auth-panel" onSubmit={handleAuth}>
            <div className="panel-title">
              <ShieldCheck size={20} />
              <h2>{authMode === "login" ? "Secure Login" : "Create Citizen Account"}</h2>
            </div>
            {authMode === "register" && (
              <label>
                Name
                <input
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Rahul Sharma"
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="rahul@gmail.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="Minimum 6 characters"
                required
              />
            </label>
            <button type="submit">
              <UserRound size={18} />
              {authMode === "login" ? "Login" : "Register"}
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
            >
              {authMode === "login" ? "Create a new account" : "Already registered? Login"}
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="metric-grid">
            <article className="metric-card">
              <ClipboardList size={22} />
              <strong>{stats.total}</strong>
              <span>Total Complaints</span>
            </article>
            <article className="metric-card">
              <AlertTriangle size={22} />
              <strong>{stats.urgent}</strong>
              <span>High Priority</span>
            </article>
            <article className="metric-card">
              <CheckCircle2 size={22} />
              <strong>{stats.open}</strong>
              <span>Open Cases</span>
            </article>
          </section>

          <section className="workspace-grid">
            <form className="panel" onSubmit={handleCreateComplaint}>
              <div className="panel-title">
                <Send size={20} />
                <h2>Register Complaint</h2>
              </div>
              <label>
                Complaint Title
                <input
                  value={complaintForm.title}
                  onChange={(event) => setComplaintForm({ ...complaintForm, title: event.target.value })}
                  placeholder="Street light not working"
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  value={complaintForm.description}
                  onChange={(event) => setComplaintForm({ ...complaintForm, description: event.target.value })}
                  placeholder="Describe the issue, location, and urgency..."
                  required
                />
              </label>
              <div className="button-row">
                <button type="button" className="secondary" onClick={handleAiPreview}>
                  <Bot size={18} />
                  AI Analyze
                </button>
                <button type="submit">
                  <Send size={18} />
                  Submit
                </button>
              </div>
              {aiPreview && (
                <pre className="ai-box">
                  {typeof aiPreview === "string" ? aiPreview : JSON.stringify(aiPreview, null, 2)}
                </pre>
              )}
            </form>

            <form className="panel" onSubmit={handleTrack}>
              <div className="panel-title">
                <Search size={20} />
                <h2>Track Complaint</h2>
              </div>
              <label>
                Tracking ID
                <input
                  value={trackingId}
                  onChange={(event) => setTrackingId(event.target.value)}
                  placeholder="CMP-1001"
                  required
                />
              </label>
              <button type="submit">
                <Search size={18} />
                Track Status
              </button>
              {trackedComplaint && <ComplaintCard complaint={trackedComplaint} />}
            </form>
          </section>

          <section className="panel">
            <div className="panel-title">
              <ClipboardList size={20} />
              <h2>My Complaints</h2>
            </div>
            <div className="complaint-list">
              {complaints.map((complaint) => (
                <ComplaintCard key={complaint._id} complaint={complaint} />
              ))}
              {complaints.length === 0 && <p className="empty-state">No complaints registered yet.</p>}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function ComplaintCard({ complaint }) {
  return (
    <article className="complaint-card">
      <div className="card-head">
        <div>
          <strong>{complaint.title}</strong>
          <span>{complaint.trackingId}</span>
        </div>
        <span className={`priority ${String(complaint.priority).toLowerCase()}`}>{complaint.priority}</span>
      </div>
      <p>{complaint.description}</p>
      <div className="detail-grid">
        <span>Category: {complaint.category}</span>
        <span>Department: {complaint.department}</span>
        <span>Status: {complaint.status}</span>
      </div>
      <p className="ai-response">{complaint.aiResponse}</p>
    </article>
  );
}

export default App;
