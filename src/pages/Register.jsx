import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BusyButton } from "../components/ui/States";
import FirebaseAuthSetupHelp, { isAuthNotConfigured } from "../components/auth/FirebaseAuthSetupHelp";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { validateEmail, validatePassword } from "../lib/validation";
import { describeError } from "../lib/firebaseErrors";

function registerErrorMessage(error) {
  if (isAuthNotConfigured(error)) return <FirebaseAuthSetupHelp action="user sign-up" />;
  if (error.code === "auth/email-already-in-use") {
    return <>An account with this email address already exists. <Link to="/login" style={{ fontWeight: 600, textDecoration: "underline" }}>Click here to sign in</Link>.</>;
  }
  return "Could not create account: " + describeError(error);
}

export default function Register() {
  useDocumentTitle("Create Account");
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", terms: false });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  const field = (key) => ({ value: form[key], onChange: (e) => setForm(f => ({ ...f, [key]: e.target.value })) });

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!validateEmail(form.email.trim())) return setError("Please enter a valid email address.");
    if (!validatePassword(form.password)) return setError("Password must be at least 8 characters long.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");

    setBusy(true);
    try {
      await register(form.email.trim(), form.password, form.name.trim());
      showToast("Account created successfully! Welcome to KHEUNH-OT.", "success");
    } catch (err) {
      console.error("Registration failed:", err);
      setError(registerErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ maxWidth: 480, width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>Join KHEUNH-OT</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Register to report lost items and claim found belongings</p>
      </div>

      {error && <div className="alert alert-danger" style={{ display: "block" }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="reg-name">Full Name <span className="required">*</span></label>
          <input id="reg-name" type="text" className="form-control" required placeholder="Alex Johnson" autoComplete="name" {...field("name")} />
        </div>
        <div className="form-group">
          <label htmlFor="reg-email">Campus Email Address <span className="required">*</span></label>
          <input id="reg-email" type="email" className="form-control" required placeholder="alex@university.edu" autoComplete="email" {...field("email")} />
          <small className="form-help">Use your official campus or student email.</small>
        </div>
        <div className="form-group">
          <label htmlFor="reg-password">Password <span className="required">*</span></label>
          <input id="reg-password" type="password" className="form-control" required placeholder="At least 8 characters" autoComplete="new-password" {...field("password")} />
        </div>
        <div className="form-group">
          <label htmlFor="reg-confirm">Confirm Password <span className="required">*</span></label>
          <input id="reg-confirm" type="password" className="form-control" required placeholder="Re-enter password" autoComplete="new-password" {...field("confirm")} />
        </div>
        <div className="form-group" style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", marginTop: "1rem" }}>
          <input id="reg-terms" type="checkbox" required style={{ marginTop: "0.25rem" }} checked={form.terms} onChange={(e) => setForm(f => ({ ...f, terms: e.target.checked }))} />
          <label htmlFor="reg-terms" style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--text-sub)" }}>
            I agree to the <Link to="/about">Campus Honor Code</Link> and will use authentic information for all reports.
          </label>
        </div>

        <BusyButton type="submit" busy={busy} busyText="Creating account..." className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "1rem" }}>
          <i className="fa-solid fa-user-plus" /> Create Account
        </BusyButton>
      </form>

      <div style={{ textAlign: "center", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)", fontSize: "0.9rem", color: "var(--text-muted)" }}>
        Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in here</Link>
      </div>
    </div>
  );
}
