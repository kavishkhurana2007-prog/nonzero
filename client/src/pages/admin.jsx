
import { useEffect, useState } from "react";
import { api } from "../services/api.js";

const statuses = [
  "submitted",
  "under_review",
  "interview",
  "accepted",
  "rejected",
  "waitlisted",
];

function getId(item) {
  return item._id || item.id;
}

function formatStatus(status) {
  return (status || "submitted").replaceAll("_", " ");
}

export default function Admin() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [applications, setApplications] = useState([]);
  const [members, setMembers] = useState([]);
  const [tab, setTab] = useState("applications");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    phone: "",
    year: "",
    role: "Member",
    linkedinUrl: "",
  });
  const [analytics, setAnalytics] = useState(null);
  const [analyticsDays, setAnalyticsDays] = useState(7);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

async function loadAnalytics(days = analyticsDays) {
  setAnalyticsLoading(true);
  setError("");

  try {
    const data = await api.getAnalytics(days);
    setAnalytics(data);
  } catch (err) {
    setError(err.message);
  } finally {
    setAnalyticsLoading(false);
  }
}
async function exportApplications() {
  setError("");
  setMessage("");
  setBusy(true);

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || ""}/api/admin/applications/export`,
      {
        credentials: "include",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to export applications. Please log in again.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `zero-applications-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setMessage("Applications exported successfully.");
  } catch (err) {
    setError(err.message);
  } finally {
    setBusy(false);
  }
}
  async function loadDashboard() {
    setError("");
    const [applicationData, memberData] = await Promise.all([
      api.getApplications(),
      api.getAdminMembers(),
    ]);

    setApplications(
      Array.isArray(applicationData.applications)
        ? applicationData.applications
        : [],
    );

    setMembers(
      Array.isArray(memberData.members) ? memberData.members : [],
    );
  }

  useEffect(() => {
    let active = true;

    api.me()
      .then((data) => {
        if (active) setAdmin(data.admin || data.user || data);
      })
      .catch(() => {
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!admin) return;

    let active = true;

    Promise.all([api.getApplications(), api.getAdminMembers()])
      .then(([applicationData, memberData]) => {
        if (!active) return;

        setApplications(
          Array.isArray(applicationData.applications)
            ? applicationData.applications
            : [],
        );

        setMembers(
          Array.isArray(memberData.members) ? memberData.members : [],
        );
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [admin]);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const data = await api.login({ email, password });
      setAdmin(data.admin || data.user || { email });
      setPassword("");
      setMessage("Logged in successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setError("");
    try {
      await api.logout();
      setAdmin(null);
      setApplications([]);
      setMembers([]);
      setMessage("Logged out.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(application, status) {
    setError("");
    setMessage("");
    setBusy(true);

    try {
      await api.updateApplicationStatus(getId(application), status);
      await loadDashboard();
      setMessage("Application status updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function acceptApplicant(application) {
    if (
      !window.confirm(
        `Accept ${application.name} and add them to the member list?`,
      )
    ) {
      return;
    }

    setError("");
    setMessage("");
    setBusy(true);

    try {
      await api.acceptApplication(getId(application));
      await loadDashboard();
      setMessage("Applicant accepted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addMember(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    const payload = {
      ...newMember,
      name: newMember.name.trim(),
      email: newMember.email.trim().toLowerCase(),
      phone: newMember.phone.trim(),
      linkedinUrl: newMember.linkedinUrl.trim(),
    };

    if (!payload.linkedinUrl) delete payload.linkedinUrl;

    try {
      await api.createMember(payload);
      setNewMember({
        name: "",
        email: "",
        phone: "",
        year: "",
        role: "Member",
        linkedinUrl: "",
      });
      await loadDashboard();
      setMessage("Member added.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMember(member) {
    setError("");
    setMessage("");
    setBusy(true);

    try {
      await api.updateMember(getId(member), {
        isActive: !member.isActive,
      });
      await loadDashboard();
      setMessage("Member updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return <main className="page-main section-wrap"><p>Checking admin session...</p></main>;
  }

  if (!admin) {
    return (
      <main className="admin-login section-wrap">
        <div className="admin-login-copy">
          <p className="eyebrow">RESTRICTED ACCESS</p>
          <h1>Admin<span className="green">.</span></h1>
          <p>Sign in to manage applications and society members.</p>
        </div>

        <form className="application-form login-form" onSubmit={handleLogin}>
          <label>
            Admin email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button className="button button-primary" disabled={busy}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-main section-wrap">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">!ZERO / CONTROL ROOM</p>
          <h1>Dashboard<span className="green">.</span></h1>
          <p className="muted">{admin.email || "Authenticated admin"}</p>
        </div>
        <button className="button button-secondary" onClick={handleLogout}>
          Log out
        </button>
      </div>

      <div className="admin-tabs">
        <button
          className={tab === "applications" ? "active" : ""}
          onClick={() => setTab("applications")}
        >
          Applications ({applications.length})
        </button>
        <button
          className={tab === "members" ? "active" : ""}
          onClick={() => setTab("members")}
        >
          Members ({members.length})
        </button>
        <button
        className={tab === "analytics" ? "active" : ""}
        onClick={() => {
        setTab("analytics");
        loadAnalytics();
        }}
        >
        Analytics
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}
      {message && <p className="success-box">{message}</p>}

      {tab === "applications" && (
    <>
        <div className="admin-heading">
        <div>
            <h2>Applications</h2>
            <p className="muted">
            {applications.length} applications loaded
                </p>
        </div>

        <button
         className="button button-primary"
            onClick={exportApplications}
            disabled={busy}
        >
         {busy ? "Please wait..." : "↓ Export CSV"}
        </button>
        </div>
        <section className="admin-list">
    
          {applications.length === 0 && (
            <p className="state-message">No applications found.</p>
          )}

          {applications.map((application) => (
            <article className="application-card" key={getId(application)}>
              <div className="application-card-heading">
                <div>
                  <h3>{application.name}</h3>
                  <p className="muted">
                    {application.email} · {application.phone}
                  </p>
                </div>
                <span className={`status-pill status-${application.status}`}>
                  {formatStatus(application.status)}
                </span>
              </div>

              <p><strong>Year:</strong> {application.year || "—"}</p>

              {application.linkedinUrl && (
                <p>
                  <a
                    href={application.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="linkedin-link"
                  >
                    LinkedIn ↗
                  </a>
                </p>
              )}

              <div className="application-reason">
                {application.reason || "No motivation statement provided."}
              </div>

              <div className="application-actions">
                <label>
                  Status
                  <select
                    value={application.status || "submitted"}
                    onChange={(event) =>
                      changeStatus(application, event.target.value)
                    }
                    disabled={busy}
                  >
                    {statuses.map((status) => (
                      <option value={status} key={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                </label>

                {application.status !== "accepted" && (
                  <button
                    className="button button-primary"
                    disabled={busy}
                    onClick={() => acceptApplicant(application)}
                  >
                    Accept & add member
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
     </>
      )}

      {tab === "members" && (
        <section className="admin-members">
          <h2>Add a member</h2>

          <form className="member-admin-form" onSubmit={addMember}>
            <label>
              Name *
              <input
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                required
              />
            </label>

            <label>
              Email *
              <input
                type="email"
                value={newMember.email}
                onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                required
              />
            </label>

            <label>
              Phone *
              <input
                type="tel"
                value={newMember.phone}
                onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                placeholder="+919876543210"
                required
              />
            </label>

            <label>
              Year *
              <select
                value={newMember.year}
                onChange={(e) => setNewMember({ ...newMember, year: e.target.value })}
                required
              >
                <option value="">Select year</option>
                <option value="1st">1st year</option>
                <option value="2nd">2nd year</option>
                <option value="3rd">3rd year</option>
                <option value="4th">4th year</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label>
              Role *
              <input
                value={newMember.role}
                onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                required
              />
            </label>

            <label>
              LinkedIn (optional)
              <input
                type="url"
                value={newMember.linkedinUrl}
                onChange={(e) => setNewMember({ ...newMember, linkedinUrl: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <button className="button button-primary" disabled={busy}>
              Add member
            </button>
          </form>

          <h2>Existing members</h2>

          <div className="admin-list">
            {members.map((member) => (
              <article className="application-card member-admin-row" key={getId(member)}>
                <div>
                  <h3>{member.name}</h3>
                  <p className="muted">
                    {member.role || "Member"} · {member.year}
                  </p>
                  <p>{member.isActive ? "Active" : "Inactive"}</p>
                </div>

                <button
                  className="button button-secondary"
                  onClick={() => toggleMember(member)}
                  disabled={busy}
                >
                  {member.isActive ? "Deactivate" : "Activate"}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
      {tab === "analytics" && (
  <section className="admin-analytics">
    <div className="admin-heading">
      <div>
        <h2>Website analytics</h2>
        <p className="muted">Traffic and engagement overview</p>
      </div>

      <select
        value={analyticsDays}
        onChange={(event) => {
          const days = Number(event.target.value);
          setAnalyticsDays(days);
          loadAnalytics(days);
        }}
      >
        <option value={7}>Last 7 days</option>
        <option value={30}>Last 30 days</option>
        <option value={90}>Last 90 days</option>
      </select>
    </div>

    {analyticsLoading && <p>Loading analytics...</p>}

    {!analyticsLoading && analytics && (
      <>
        <div className="admin-list">
          <article className="application-card">
            <p className="muted">Total applications</p>
            <h2>{analytics.totalApplications ?? 0}</h2>
          </article>

          <article className="application-card">
            <p className="muted">
              Applications in the last {analytics.periodDays} days
            </p>
            <h2>{analytics.recentApplications ?? 0}</h2>
          </article>

          <article className="application-card">
            <p className="muted">Page views</p>
            <h2>{analytics.events?.page_view ?? 0}</h2>
          </article>

          <article className="application-card">
            <p className="muted">Join clicks</p>
            <h2>{analytics.events?.join_click ?? 0}</h2>
          </article>

          <article className="application-card">
            <p className="muted">Application form starts</p>
            <h2>{analytics.events?.application_form_start ?? 0}</h2>
          </article>

          <article className="application-card">
            <p className="muted">LinkedIn clicks</p>
            <h2>{analytics.events?.linkedin_click ?? 0}</h2>
          </article>

          
        </div>

        <h2>Daily activity</h2>

        {analytics.dailyEvents?.length > 0 ? (
          <div className="admin-list">
            {analytics.dailyEvents.map((item, index) => (
              <article
                className="application-card"
                key={`${item._id.date}-${item._id.eventType}-${index}`}
              >
                <strong>{item._id._id}</strong>
                <p className="muted">
                  {item._id.eventType.replaceAll("_", " ")}
                </p>
                <h3>{item.count}</h3>
              </article>
            ))}
          </div>
        ) : (
          <p className="state-message">
            No tracked events for this period yet.
          </p>
        )}
      </>
    )}

    {!analyticsLoading && !analytics && (
      <p className="state-message">
        Analytics could not be loaded. Check the error message above and try again.
      </p>
    )}

    <button
      className="button button-secondary"
      onClick={() => loadAnalytics()}
      disabled={analyticsLoading}
    >
      Refresh analytics
    </button>
  </section>
)}
    </main>
  );
}
