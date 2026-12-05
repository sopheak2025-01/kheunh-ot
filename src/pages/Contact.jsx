import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function Contact() {
  useDocumentTitle("Contact");
  const showToast = useToast();

  // No backend for inquiries yet: the form only confirms locally.
  function handleSubmit(e) {
    e.preventDefault();
    showToast("Thank you! Your message has been sent to the Campus Lost & Found coordinator.", "success");
    e.currentTarget.reset();
  }

  return (
    <main className="page-wrapper" style={{ maxWidth: 960 }}>
      <div className="page-header" style={{ textAlign: "center", display: "block", marginBottom: "2.5rem" }}>
        <h1 style={{ fontSize: "2.25rem", fontWeight: 800, color: "var(--primary)" }}>Contact Campus Support</h1>
        <p style={{ color: "var(--text-muted)" }}>Reach out to the University Lost &amp; Found Coordinator or Campus Safety Desk.</p>
      </div>

      <div className="form-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem", alignItems: "flex-start" }}>
        <div className="form-card">
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1rem", color: "var(--text-main)" }}>Send an Inquiry</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="contact-name">Your Full Name <span className="required">*</span></label>
              <input id="contact-name" type="text" className="form-control" required placeholder="Alex Johnson" />
            </div>
            <div className="form-group">
              <label htmlFor="contact-email">Campus Email <span className="required">*</span></label>
              <input id="contact-email" type="email" className="form-control" required placeholder="alex@university.edu" />
            </div>
            <div className="form-group">
              <label htmlFor="contact-subject">Subject <span className="required">*</span></label>
              <input id="contact-subject" type="text" className="form-control" required placeholder="e.g. Inquiring about item #id_..." />
            </div>
            <div className="form-group">
              <label htmlFor="contact-message">Message <span className="required">*</span></label>
              <textarea id="contact-message" className="form-control" rows={4} required placeholder="Provide as much context as possible..." />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%" }}>
              <i className="fa-solid fa-paper-plane" /> Send Message
            </button>
          </form>
        </div>

        <div>
          <div style={{ background: "white", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.75rem", marginBottom: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
            <h4 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.75rem" }}>
              <i className="fa-solid fa-location-dot" style={{ color: "var(--accent)" }} /> Central Campus Drop-off
            </h4>
            <p style={{ fontSize: "0.9rem", color: "var(--text-sub)", lineHeight: 1.6, marginBottom: "1rem" }}>
              <strong>Campus Safety &amp; Security Headquarters</strong><br />
              Student Services Complex, Ground Floor, Suite 102<br />
              University Campus Avenue
            </p>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              <div><i className="fa-regular fa-clock" /> <strong>Hours:</strong> Open 24 Hours / 7 Days a Week</div>
              <div style={{ marginTop: "0.35rem" }}><i className="fa-solid fa-phone" /> <strong>Office:</strong> (555) 234-5678</div>
              <div style={{ marginTop: "0.35rem" }}><i className="fa-solid fa-envelope" /> <strong>Email:</strong> lostfound@university.edu</div>
            </div>
          </div>

          <div style={{ background: "var(--warning-light)", border: "1px solid #fde68a", borderRadius: "var(--radius-md)", padding: "1.25rem" }}>
            <h5 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#92400e", marginBottom: "0.35rem" }}>
              <i className="fa-solid fa-triangle-exclamation" /> Emergency Notice
            </h5>
            <p style={{ fontSize: "0.85rem", color: "#78350f", lineHeight: 1.5 }}>
              If you suspect an item was stolen, or if it involves a government passport, high-value official keys, or dangerous materials, contact <strong>Campus Police Emergency Hotline</strong> directly at <strong>(555) 911-0000</strong>.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
