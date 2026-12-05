import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../../components/ui/Modal";
import Avatar from "../../components/ui/Avatar";
import { RoleBadge } from "../../components/ui/Badges";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { validatePassword } from "../../lib/validation";
import { updateAccountProfile, changeProfilePhoto, changePassword, deleteAccount } from "../../services/profile";
import { describeError } from "../../lib/firebaseErrors";

const CARD_TITLE = { fontSize: "1.15rem", fontWeight: 700, marginBottom: "1.25rem" };

function ProfilePhotoCard() {
  const { profile, updateLocalProfile } = useAuth();
  const showToast = useToast();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false);
  const hasPhoto = Boolean(profile.photoURL);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!file.type.startsWith("image/")) return showToast("Please choose an image file.", "danger");
    setBusy(true);
    try {
      const photoURL = await changeProfilePhoto(file);
      updateLocalProfile({ photoURL });
      showToast("Profile photo updated!", "success");
    } catch (err) {
      showToast("Could not update photo: " + describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto() {
    setBusy(true);
    try {
      await updateAccountProfile({ photoURL: "" });
      updateLocalProfile({ photoURL: "" });
      showToast("Profile photo removed.", "info");
    } catch (err) {
      showToast("Could not remove photo: " + describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ marginBottom: "2rem" }}>
      <h3 style={CARD_TITLE}>Profile Photo</h3>
      <div className="profile-photo-row">
        <Avatar name={profile.displayName} photoURL={profile.photoURL} size={88} />
        <div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => fileInput.current?.click()}>
              {busy
                ? <><i className="fa-solid fa-spinner fa-spin" /> Uploading...</>
                : <><i className="fa-solid fa-camera" /> {hasPhoto ? "Change Photo" : "Upload Photo"}</>}
            </button>
            {hasPhoto && (
              <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={removePhoto}>
                <i className="fa-solid fa-trash" /> Remove
              </button>
            )}
          </div>
          <small className="form-help" style={{ display: "block", marginTop: "0.5rem" }}>
            JPEG, PNG or WebP. It is cropped to a circle around your face.
          </small>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFile} />
        </div>
      </div>
    </div>
  );
}

function PersonalInfoCard() {
  const { user, profile, updateLocalProfile } = useAuth();
  const showToast = useToast();
  const [name, setName] = useState(profile.displayName || "");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const newName = name.trim();
    if (!newName) return;
    setBusy(true);
    try {
      await updateAccountProfile({ displayName: newName });
      updateLocalProfile({ displayName: newName });
      showToast("Profile updated successfully!", "success");
    } catch (err) {
      showToast("Update failed: " + describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ marginBottom: "2rem" }}>
      <h3 style={CARD_TITLE}>Personal Information</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="prof-email">Campus Email</label>
          <input id="prof-email" type="email" className="form-control" disabled value={user.email || ""} style={{ background: "var(--bg-alt)", cursor: "not-allowed" }} />
          <small className="form-help">Email cannot be changed directly for university identity verification.</small>
        </div>
        <div className="form-group">
          <label htmlFor="prof-name">Display Name <span className="required">*</span></label>
          <input id="prof-name" type="text" className="form-control" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Account Role</label>
          <div><RoleBadge role={profile.role} long /></div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.5rem" }} disabled={busy}>
          <i className="fa-solid fa-floppy-disk" /> Save Profile Changes
        </button>
      </form>
    </div>
  );
}

function PasswordCard() {
  const showToast = useToast();
  const [pass, setPass] = useState({ next: "", confirm: "" });
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validatePassword(pass.next)) return showToast("Password must be at least 8 characters.", "danger");
    if (pass.next !== pass.confirm) return showToast("Passwords do not match.", "danger");
    setBusy(true);
    try {
      await changePassword(pass.next);
      showToast("Password changed successfully!", "success");
      setPass({ next: "", confirm: "" });
    } catch (err) {
      showToast("Could not update password: " + describeError(err), "danger");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card" style={{ marginBottom: "2rem" }}>
      <h3 style={CARD_TITLE}>Change Password</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="prof-new-pass">New Password <span className="required">*</span></label>
          <input id="prof-new-pass" type="password" className="form-control" required placeholder="Minimum 8 characters" autoComplete="new-password" value={pass.next} onChange={(e) => setPass(p => ({ ...p, next: e.target.value }))} />
        </div>
        <div className="form-group">
          <label htmlFor="prof-confirm-pass">Confirm New Password <span className="required">*</span></label>
          <input id="prof-confirm-pass" type="password" className="form-control" required placeholder="Re-enter new password" autoComplete="new-password" value={pass.confirm} onChange={(e) => setPass(p => ({ ...p, confirm: e.target.value }))} />
        </div>
        <button type="submit" className="btn btn-outline" style={{ marginTop: "0.5rem" }} disabled={busy}>
          <i className="fa-solid fa-key" /> Update Password
        </button>
      </form>
    </div>
  );
}

function DeleteAccountModal({ onClose }) {
  const showToast = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");

  async function handleDelete() {
    try {
      await deleteAccount(password);
      showToast("Account deleted.", "info");
      navigate("/");
    } catch (err) {
      const wrongPass = ["auth/invalid-credential", "auth/invalid-login-credentials", "auth/wrong-password"].includes(err.code);
      showToast(wrongPass ? "Incorrect password. Your account was not deleted." : "Could not delete the account: " + describeError(err), "danger");
      return false;
    }
  }

  return (
    <Modal title="Delete Account" confirmText="Delete Account" confirmClass="btn-danger" onConfirm={handleDelete} onClose={onClose}>
      <p>Are you sure you want to delete your KHEUNH-OT account? Your reports, photos and notifications will be permanently removed.</p>
      <div className="form-group" style={{ marginTop: "1rem" }}>
        <label htmlFor="del-pass">Confirm your password</label>
        <input id="del-pass" type="password" className="form-control" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
    </Modal>
  );
}

export default function Profile() {
  useDocumentTitle("Profile Settings");
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="dashboard-container" style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div className="page-header-text">
          <h1>Profile &amp; Account Settings</h1>
          <p>Manage your campus identity, security credentials, and preferences.</p>
        </div>
      </div>

      <ProfilePhotoCard />
      <PersonalInfoCard />
      <PasswordCard />

      <div className="form-card" style={{ borderColor: "#fecaca", backgroundColor: "#fffafb" }}>
        <h3 style={{ ...CARD_TITLE, color: "var(--danger)", marginBottom: "0.5rem" }}>Account Removal</h3>
        <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
          Permanently delete your profile and account information from KHEUNH-OT.
        </p>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleting(true)}>
          <i className="fa-solid fa-user-xmark" /> Delete My Account
        </button>
      </div>

      {deleting && <DeleteAccountModal onClose={() => setDeleting(false)} />}
    </div>
  );
}
