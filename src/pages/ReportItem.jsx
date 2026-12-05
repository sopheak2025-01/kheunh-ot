import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PhotoDropzone from "../components/reports/PhotoDropzone";
import { BusyButton } from "../components/ui/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { todayISO } from "../lib/format";
import { itemPath } from "../lib/links";
import { createReport } from "../services/reports";
import { describeError } from "../lib/firebaseErrors";
import BackButton from "../components/ui/BackButton";

/** Everything that differs between the "lost" and "found" forms. */
const VARIANTS = {
  lost: {
    title: "Report Lost Item",
    badge: <span className="badge badge-lost" style={{ marginBottom: "0.5rem" }}><i className="fa-solid fa-arrow-trend-down" /> MISSING BELONGING</span>,
    heading: "Report a Lost Item",
    intro: "Provide details about your missing item so campus members can help you locate it.",
    tip: null,
    namePlaceholder: "e.g. Silver 13-inch MacBook Air",
    descLabel: "Description & Key Details",
    descPlaceholder: "Describe appearance, color, brand, stickers, scratches, or contents inside...",
    descHelp: "Do not include private passwords or security codes in public descriptions.",
    locationLabel: "Last Seen Location",
    locationPlaceholder: "e.g. Main Library, 2nd floor study pod",
    dateLabel: "Date Lost",
    contactLabel: "Safe Contact Preference",
    contactOptions: [
      ["In-App Notification & Campus Email", "In-App Notification & Campus Email"],
      ["Campus Security Helpdesk", "Campus Security Helpdesk Drop-off"],
      ["Direct Message", "Direct Message through Admin"]
    ],
    notesPlaceholder: "e.g. Reward offered / urgent for final exams",
    photoLabel: "Photo (Optional, max 5 MB)",
    submitClass: "btn btn-danger btn-lg",
    submitText: "Publish Lost Item Report"
  },
  found: {
    title: "Report Found Item",
    badge: <span className="badge badge-found" style={{ marginBottom: "0.5rem" }}><i className="fa-solid fa-hand-holding-hand" /> FOUND PROPERTY</span>,
    heading: "Report a Found Item",
    intro: "Help return an item to its rightful owner by publishing a found item report.",
    tip: <><strong>Tip for Finders:</strong> Do not reveal every private detail (such as serial numbers or phone lock screens) so that owners can verify their claim securely.</>,
    namePlaceholder: "e.g. Blue HydroFlask Bottle with stickers",
    descLabel: "Description",
    descPlaceholder: "General description of the item found...",
    descHelp: null,
    locationLabel: "Location Found",
    locationPlaceholder: "e.g. Student Union Dining Hall, table near window",
    dateLabel: "Date Found",
    contactLabel: "Item Custody / Contact Preference",
    contactOptions: [
      ["Handed to Campus Security Desk", "Turned in to Campus Security Desk"],
      ["Holding safely myself - In-App Claims", "Holding safely myself (respond to In-App Claims)"],
      ["Department Office Reception", "Left at Department Office Reception"]
    ],
    notesPlaceholder: "e.g. Will hold until Friday then transfer to Campus Police",
    photoLabel: "Photo (Recommended, max 5 MB)",
    submitClass: "btn btn-accent btn-lg",
    submitText: "Publish Found Item Report"
  }
};

export default function ReportItem({ type }) {
  const v = VARIANTS[type];
  useDocumentTitle(v.title);
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const categories = useCategories();

  const [form, setForm] = useState({
    itemName: "",
    category: "",
    description: "",
    location: "",
    incidentDate: todayISO(),
    contactPreference: v.contactOptions[0][0],
    additionalNotes: ""
  });
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  const field = (key) => ({ value: form[key], onChange: (e) => setForm(f => ({ ...f, [key]: e.target.value })) });

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const report = await createReport({ ...form, reportType: type }, photo, user);
      showToast(`${type === "lost" ? "Lost" : "Found"} item report successfully published!`, "success");
      if (report.photoError) showToast("The photo could not be uploaded: " + describeError(report.photoError), "warning");
      navigate(itemPath(report.id));
    } catch (err) {
      console.error("Report submission failed:", err);
      showToast("Failed to submit report: " + describeError(err), "danger");
      setBusy(false);
    }
  }

  return (
    <main className="page-wrapper" style={{ maxWidth: 820 }}>
      <BackButton fallback="/dashboard" />
      <div className="page-header">
        <div className="page-header-text">
          {v.badge}
          <h1>{v.heading}</h1>
          <p>{v.intro}</p>
        </div>
      </div>

      {v.tip && (
        <div className="alert alert-info">
          <i className="fa-solid fa-circle-info" />
          <div>{v.tip}</div>
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="item-name">Item Name <span className="required">*</span></label>
              <input id="item-name" type="text" className="form-control" required maxLength={80} placeholder={v.namePlaceholder} {...field("itemName")} />
            </div>
            <div className="form-group">
              <label htmlFor="item-category">Category <span className="required">*</span></label>
              <select id="item-category" className="form-control" required {...field("category")}>
                <option value="">Select a category</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="item-desc">{v.descLabel} <span className="required">*</span></label>
            <textarea id="item-desc" className="form-control" rows={4} required maxLength={600} placeholder={v.descPlaceholder} {...field("description")} />
            {v.descHelp && <small className="form-help">{v.descHelp}</small>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="item-location">{v.locationLabel} <span className="required">*</span></label>
              <input id="item-location" type="text" className="form-control" required maxLength={100} placeholder={v.locationPlaceholder} {...field("location")} />
            </div>
            <div className="form-group">
              <label htmlFor="item-date">{v.dateLabel} <span className="required">*</span></label>
              <input id="item-date" type="date" className="form-control" required max={todayISO()} {...field("incidentDate")} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="item-contact">{v.contactLabel} <span className="required">*</span></label>
              <select id="item-contact" className="form-control" required {...field("contactPreference")}>
                {v.contactOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="item-notes">Additional Notes (Optional)</label>
              <input id="item-notes" type="text" className="form-control" placeholder={v.notesPlaceholder} {...field("additionalNotes")} />
            </div>
          </div>

          <PhotoDropzone label={v.photoLabel} file={photo} onChange={setPhoto} />

          <div style={{ marginTop: "2rem", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
            <Link to="/dashboard" className="btn btn-outline">Cancel</Link>
            <BusyButton type="submit" busy={busy} busyText="Optimizing photo & uploading..." className={v.submitClass}>
              <i className="fa-solid fa-paper-plane" /> {v.submitText}
            </BusyButton>
          </div>
        </form>
      </div>
    </main>
  );
}
