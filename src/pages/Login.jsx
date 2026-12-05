import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Modal from "../components/ui/Modal";
import { BusyButton } from "../components/ui/States";
import FirebaseAuthSetupHelp, { isAuthNotConfigured } from "../components/auth/FirebaseAuthSetupHelp";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { loginUser, sendPasswordReset } from "../services/auth";
import { validateEmail } from "../lib/validation";
import { describeError } from "../lib/firebaseErrors";
import PasswordInput from "../components/ui/PasswordInput";

const SUSPENDED_MESSAGE = "This account has been suspended. Please contact Campus Security.";

function loginErrorMessage(error) {
  if (isAuthNotConfigured(error)) return <FirebaseAuthSetupHelp action="login" />;
  switch (error.code) {
    case "auth/user-disabled":
      return error.message;
    case "auth/user-not-found":
      return <>No user found with this email. <Link to="/register" style={{ fontWeight: 600, textDecoration: "underline" }}>Click here to register</Link>.</>;
    default:
      return describeError(error, "Could not sign in. Please try again.");
  }
}

function ResetPasswordModal({ initialEmail, onClose }) {
  const showToast = useToast();
  const [email, setEmail] = useState(initialEmail);

  async function handleSend() {
    if (!validateEmail(email.trim())) {
      showToast("Please provide a valid email.", "danger");
      return false;
    }
    try {
      await sendPasswordReset(email.trim());
      showToast("Password reset email sent! Check your inbox.", "success");
    } catch (err) {
      showToast("Failed to send reset link: " + describeError(err), "danger");
      return false;
    }
  }

  return (
    <Modal title="Reset Password" confirmText="Send Reset Link" onConfirm={handleSend} onClose={onClose}>
      <p style={{ fontSize: "0.95rem", color: "var(--text-sub)", marginBottom: "1rem" }}>
        Enter your campus email address to receive a secure password reset link from Firebase.
      </p>
      <div className="form-group">
        <label htmlFor="reset-email">Email Address</label>
        <input id="reset-email" type="email" className="form-control" placeholder="student@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
    </Modal>
  );
}

export default function Login() {
  useDocumentTitle("Log In");
  const { user, suspended } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const showToast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(searchParams.get("suspended") || suspended ? SUSPENDED_MESSAGE : null);
  const [busy, setBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  // Navigate once the auth context has the user, so route guards see the new session
  const redirectTo = location.state?.from?.pathname || "/dashboard";
  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!validateEmail(email.trim())) {
      setError("Please enter a valid university email address.");
      return;
    }
    setBusy(true);
    try {
      await loginUser(email.trim(), password);
      showToast("Signed in successfully!", "success");
    } catch (err) {
      console.error("Login failed:", err);
      setError(loginErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ maxWidth: 440, width: "100%" }}>
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>Welcome back</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>Enter your university credentials to access KHEUNH-OT</p>
      </div>

      {error && <div className="alert alert-danger" style={{ display: "block" }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-email">Campus Email Address <span className="required">*</span></label>
          <input id="login-email" type="email" className="form-control" required placeholder="student@university.edu" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="form-group">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
            <label htmlFor="login-password" style={{ marginBottom: 0 }}>Password <span className="required">*</span></label>
            <button type="button" onClick={() => setResetOpen(true)} style={{ fontSize: "0.8rem", background: "none", border: "none", padding: 0, color: "var(--secondary)", cursor: "pointer" }}>
              Forgot password?
            </button>
          </div>
          <PasswordInput id="login-password" required placeholder="••••••••" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <BusyButton type="submit" busy={busy} busyText="Signing in..." className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "1rem" }}>
          <i className="fa-solid fa-arrow-right-to-bracket" /> Sign In
        </BusyButton>
      </form>

      <div style={{ textAlign: "center", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border)", fontSize: "0.9rem", color: "var(--text-muted)" }}>
        Don't have an account yet? <Link to="/register" style={{ fontWeight: 600 }}>Create an account</Link>
      </div>

      {resetOpen && <ResetPasswordModal initialEmail={email.trim()} onClose={() => setResetOpen(false)} />}
    </div>
  );
}
