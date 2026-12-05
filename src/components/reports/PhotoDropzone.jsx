import { useEffect, useRef, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { validateImageFile } from "../../lib/validation";

/** Click-or-drop image picker with preview. Calls onChange(File | null). */
export default function PhotoDropzone({ label, file, onChange, maxSizeMB = 5 }) {
  const showToast = useToast();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Stop the browser from opening a file dropped just outside the zone
  useEffect(() => {
    const prevent = (e) => e.preventDefault();
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  }, []);

  function accept(candidate) {
    if (!candidate) return;
    const check = validateImageFile(candidate, maxSizeMB);
    if (!check.valid) {
      showToast(check.error, "danger");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    onChange(candidate);
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const dt = e.dataTransfer;
    const dropped = dt?.files?.[0] || (dt?.items?.[0]?.kind === "file" ? dt.items[0].getAsFile() : null);
    accept(dropped);
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    onChange(null);
  }

  const dragHandlers = {
    onDragEnter: (e) => { e.preventDefault(); setDragging(true); },
    onDragOver: (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; setDragging(true); },
    onDragLeave: (e) => { e.preventDefault(); setDragging(false); },
    onDragEnd: () => setDragging(false),
    onDrop: handleDrop
  };

  return (
    <div className="form-group">
      <label>{label}</label>
      <div className={`file-dropzone${dragging ? " dragover" : ""}`} onClick={() => inputRef.current?.click()} {...dragHandlers}>
        <i className="fa-solid fa-cloud-arrow-up" />
        <p><strong>Click to browse</strong> or drag and drop a photo</p>
        <small style={{ color: "var(--text-muted)" }}>Supports JPG, PNG or WebP (Up to {maxSizeMB} MB)</small>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: "none" }}
          onChange={(e) => accept(e.target.files[0])}
        />
      </div>
      {file && previewUrl && (
        <div className="preview-container" style={{ display: "flex" }}>
          <img src={previewUrl} className="preview-thumbnail" alt="Selected preview" />
          <div>
            <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>{file.name} ({(file.size / 1024).toFixed(0)} KB)</p>
            <button type="button" className="btn btn-outline btn-sm" style={{ color: "var(--danger)", borderColor: "#fca5a5" }} onClick={clear}>
              <i className="fa-solid fa-trash" /> Remove Photo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
