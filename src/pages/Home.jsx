import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ReportGrid } from "../components/reports/ReportCard";
import { ErrorState, LoadingState } from "../components/ui/States";
import { useLoader } from "../hooks/useLoader";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getRecentReports, getPublicStats } from "../services/reports";

const STEPS = [
  { icon: "fa-pen-to-square", tone: "primary", title: "1. Post a Report", text: "Describe what was lost or found with campus location details, date, category, and an optional photo." },
  { icon: "fa-shield-halved", tone: "accent", title: "2. Verify Ownership", text: "Claimants submit confidential identifying details (like lock codes, engravings, or wallpaper) verified by staff." },
  { icon: "fa-handshake", tone: "success", title: "3. Safe Return", text: "Arrange a safe pickup at the Campus Security or designated student service desk and mark the item as returned." }
];

const FAQ = [
  { q: "Are my personal phone number and student ID displayed publicly?", a: "No. KHEUNH-OT uses privacy-first safe contact channels. Sensitive identifying info is only shared with authorized campus administrators during claims verification." },
  { q: "How do I prove a found item belongs to me?", a: "Click \"Submit Ownership Claim\" on any found item card and provide identifying details that aren't visible in the photo (e.g. serial number, unique marks, or inner contents)." }
];

const STAT_TILES = [
  ["total", "Reports Handled", "var(--primary)"],
  ["resolved", "Belongings Returned", "var(--success)"],
  ["active", "Currently Active Posts", "var(--accent)"]
];

function HeroSearch() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); navigate(`/browse?q=${encodeURIComponent(term.trim())}`); }}
      style={{ maxWidth: 620, margin: "0 auto 2.5rem", display: "flex", gap: "0.5rem", background: "white", padding: "0.5rem", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-lg)" }}
    >
      <input
        type="text"
        className="form-control"
        placeholder="Search by item name, location, or keyword..."
        style={{ border: "none", boxShadow: "none" }}
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <button type="submit" className="btn btn-primary btn-lg" style={{ flexShrink: 0 }}>
        <i className="fa-solid fa-magnifying-glass" /> Search
      </button>
    </form>
  );
}

function RecentSection({ type, title, subtitle }) {
  const { data, loading, error, reload } = useLoader(() => getRecentReports(type, 3), [type], []);
  return (
    <section style={{ marginBottom: "3.5rem" }}>
      <div className="page-header">
        <div className="page-header-text">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <Link to={`/browse?type=${type}`} className="btn btn-outline">View All {type === "lost" ? "Lost" : "Found"} &rarr;</Link>
      </div>
      {loading
        ? <LoadingState message="Loading recent items..." />
        : error
          ? <ErrorState error={error} title="Could not load recent items" onRetry={reload} />
          : <ReportGrid reports={data} emptyText={`No recent ${type} items reported.`} />}
    </section>
  );
}

export default function Home() {
  useDocumentTitle(null);
  const { data: stats } = useLoader(getPublicStats, [], null);

  return (
    <main>
      <section className="hero-section" style={{ background: "linear-gradient(135deg, #1e3a8a, #172554)", color: "white", padding: "5rem 1.5rem", textAlign: "center" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "#fef08a", marginBottom: "1.25rem", fontSize: "0.85rem", padding: "0.4rem 1rem" }}>
            <i className="fa-solid fa-university" /> OFFICIAL UNIVERSITY COMMUNITY SERVICE
          </span>
          <h1 style={{ fontSize: "3rem", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.15, marginBottom: "1.25rem" }}>
            Lost something on campus?<br /><span style={{ color: "#fbbf24" }}>Let's get it back to you.</span>
          </h1>
          <p style={{ fontSize: "1.15rem", color: "#cbd5e1", maxWidth: 640, margin: "0 auto 2.5rem", lineHeight: 1.6 }}>
            KHEUNH-OT connects students, faculty, and campus staff to report missing items, match found belongings, and arrange secure returns.
          </p>
          <HeroSearch />
          <div className="hero-actions" style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/report/lost" className="btn btn-danger btn-lg"><i className="fa-solid fa-arrow-trend-down" /> Report Lost Item</Link>
            <Link to="/report/found" className="btn btn-accent btn-lg"><i className="fa-solid fa-hand-holding-hand" /> Report Found Item</Link>
            <Link to="/browse" className="btn btn-outline btn-lg" style={{ color: "white", borderColor: "rgba(255,255,255,0.4)" }}><i className="fa-solid fa-list-ul" /> Browse All</Link>
          </div>
        </div>
      </section>

      <section style={{ background: "white", borderBottom: "1px solid var(--border)", padding: "2rem 1.5rem" }}>
        <div className="stats-banner" style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem", textAlign: "center" }}>
          {STAT_TILES.map(([key, label, color]) => (
            <div key={key}>
              <div style={{ fontSize: "2.25rem", fontWeight: 800, color }}>{stats ? stats[key] : "–"}</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.9rem", fontWeight: 600 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="page-wrapper">
        <RecentSection type="lost" title="Recently Reported Lost Items" subtitle="Help your fellow campus members find their missing belongings." />
        <RecentSection type="found" title="Recently Reported Found Items" subtitle="Did you lose any of these? Check if someone has turned it in." />

        <section style={{ background: "white", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "3rem 2rem", marginBottom: "3.5rem" }}>
          <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto 2.5rem" }}>
            <h2 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>How KHEUNH-OT Works</h2>
            <p style={{ color: "var(--text-muted)" }}>A simple, three-step transparent process to safeguard campus property.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "2rem" }}>
            {STEPS.map(step => (
              <div key={step.title} style={{ textAlign: "center", padding: "1.5rem" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: `var(--${step.tone}-light)`, color: `var(--${step.tone})`, display: "grid", placeItems: "center", fontSize: "1.75rem", margin: "0 auto 1.25rem" }}>
                  <i className={`fa-solid ${step.icon}`} />
                </div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.5rem" }}>{step.title}</h3>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ maxWidth: 800, margin: "0 auto 3rem" }}>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)", textAlign: "center", marginBottom: "1.75rem" }}>Frequently Asked Questions</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {FAQ.map(item => (
              <div key={item.q} style={{ background: "white", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "1.25rem" }}>
                <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.4rem" }}>{item.q}</h4>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
