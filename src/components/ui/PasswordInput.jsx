import { useState } from "react";

/**
 * Password box with an eye button to show or hide what was typed.
 * Accepts the same props as a normal <input> (id, value, onChange, autoComplete...).
 */
export default function PasswordInput({ className = "form-control", ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="password-field">
      <input {...props} type={visible ? "text" : "password"} className={className} />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible(v => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        aria-controls={props.id}
        title={visible ? "Hide password" : "Show password"}
      >
        <i className={visible ? "fa-regular fa-eye-slash" : "fa-regular fa-eye"} />
      </button>
    </div>
  );
}
