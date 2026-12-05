import { firebaseConfig } from "../../lib/firebase";

/** Shown when Email/Password sign-in has not been enabled in the Firebase console. */
export default function FirebaseAuthSetupHelp({ action = "login" }) {
  const projectId = firebaseConfig.projectId;
  return (
    <div style={{ textAlign: "left", lineHeight: 1.5 }}>
      <strong style={{ color: "#991b1b", display: "block", marginBottom: "0.35rem" }}>
        <i className="fa-solid fa-triangle-exclamation" /> Firebase Authentication is not activated yet!
      </strong>
      <span style={{ fontSize: "0.85rem", color: "#4b5563" }}>
        To enable {action} in your Firebase project (<code>{projectId}</code>):
      </span>
      <ol style={{ fontSize: "0.82rem", margin: "0.5rem 0 0.5rem 1.25rem", color: "#374151", paddingLeft: "0.25rem" }}>
        <li>
          Open{" "}
          <a href={`https://console.firebase.google.com/project/${projectId}/authentication`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--secondary)", fontWeight: 600, textDecoration: "underline" }}>
            Firebase Authentication Console &rarr;
          </a>
        </li>
        <li>Click the blue <strong>"Get started"</strong> button.</li>
        <li>Under the <strong>"Sign-in method"</strong> tab, click <strong>"Email/Password"</strong>.</li>
        <li>Turn on the <strong>"Enable"</strong> toggle switch and click <strong>"Save"</strong>.</li>
      </ol>
    </div>
  );
}

export const isAuthNotConfigured = (error) =>
  error?.code === "auth/configuration-not-found" || error?.message?.includes("configuration-not-found");
