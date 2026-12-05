import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page Not Found");
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", backgroundColor: "var(--bg-main)", textAlign: "center", padding: "2rem" }}>
      <div style={{ maxWidth: 520, width: "100%" }}>
        <div style={{ fontSize: "6rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1, marginBottom: "1rem" }}>404</div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--text-main)", marginBottom: "0.75rem" }}>
          Looks like this page is lost too!
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1rem", lineHeight: 1.6, marginBottom: "2rem" }}>
          The page or campus report you are looking for doesn't exist, has been resolved, or was moved to another location.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/" className="btn btn-primary"><i className="fa-solid fa-house" /> KHEUNH-OT Home</Link>
          <Link to="/browse" className="btn btn-outline"><i className="fa-solid fa-compass" /> Browse Board</Link>
          <Link to="/contact" className="btn btn-outline"><i className="fa-solid fa-headset" /> Get Help</Link>
        </div>
      </div>
    </div>
  );
}
