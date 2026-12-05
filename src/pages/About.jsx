import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const H2 = { fontSize: "1.4rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.75rem" };
const P = { color: "var(--text-sub)", marginBottom: "1.5rem" };
const DESK = { background: "var(--bg-main)", padding: "1.25rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border)" };

export default function About() {
  useDocumentTitle("About");
  return (
    <main className="page-wrapper" style={{ maxWidth: 860 }}>
      <div className="page-header" style={{ textAlign: "center", display: "block", marginBottom: "3rem" }}>
        <span className="badge badge-approved" style={{ marginBottom: "0.75rem" }}>CAMPUS INITIATIVE</span>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--primary)" }}>About KHEUNH-OT</h1>
        <p style={{ fontSize: "1.1rem", color: "var(--text-muted)", maxWidth: 600, margin: "0 auto" }}>
          Dedicated to safeguarding belongings and fostering honesty across our campus community.
        </p>
      </div>

      <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "2.5rem", boxShadow: "var(--shadow-sm)", lineHeight: 1.8 }}>
        <h2 style={H2}>Our Mission</h2>
        <p style={P}>
          Every semester, hundreds of laptops, tablets, wallets, keys, and water bottles are misplaced in lecture halls, dining areas, and libraries. <strong>KHEUNH-OT</strong> was built as a modern, cloud-based platform that replaces chaotic bulletin boards with an organized, privacy-respecting, and verifiable lost-and-found system.
        </p>

        <h2 style={H2}>Privacy-First Verification</h2>
        <p style={P}>
          We believe in protecting student identity. Public reports omit sensitive identifying details (like student ID numbers, laptop serial codes, or phone lock screen passwords). To claim a found item, users submit confidential ownership proofs that are verified by authorized campus staff before an item is released.
        </p>

        <h2 style={H2}>Safe Return Locations</h2>
        <p style={{ ...P, marginBottom: "2rem" }}>
          Never meet an unknown party in an unmonitored location. All physical exchanges should take place at official university contact points:
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
          <div style={DESK}>
            <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}><i className="fa-solid fa-shield-halved" style={{ color: "var(--primary)" }} /> Campus Safety Desk</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Main Administration Hall, Room 104<br />Open 24/7 for valuable property.</p>
          </div>
          <div style={DESK}>
            <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}><i className="fa-solid fa-book-open" style={{ color: "var(--secondary)" }} /> University Library Circulation</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Library 1st Floor Welcome Desk<br />Mon – Fri: 8:00 AM – 10:00 PM</p>
          </div>
        </div>

        <div style={{ textAlign: "center", paddingTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
          <Link to="/browse" className="btn btn-primary btn-lg">Explore Campus Lost &amp; Found Board &rarr;</Link>
        </div>
      </div>
    </main>
  );
}
