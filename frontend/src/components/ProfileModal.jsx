import { useEffect, useState } from "react";
import { ArrowUpRight, ImagePlus, Trash2, UserRound, X } from "lucide-react";
import { api, assetUrl } from "../api";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ProfileModal({ user, onClose, onSuccess }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    first_name: user?.profile?.first_name || "",
    last_name: user?.profile?.last_name || "",
    phone: user?.profile?.phone || "",
    avatar_url: user?.profile?.avatar_url || "",
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(
    assetUrl(user?.profile?.avatar_url),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreview(assetUrl(form.avatar_url));
      return undefined;
    }

    const previewUrl = URL.createObjectURL(photoFile);
    setPhotoPreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [photoFile, form.avatar_url]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function choosePhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!PHOTO_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setError("Profile photo must be 2 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setPhotoFile(file);
  }

  const requiresNameParts = Boolean(
    !user?.profile &&
    (photoFile ||
      form.avatar_url ||
      form.phone ||
      form.first_name ||
      form.last_name),
  );
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      let body = JSON.stringify(form);
      if (photoFile) {
        body = new FormData();
        Object.entries(form).forEach(([field, value]) =>
          body.append(field, value),
        );
        body.append("avatar", photoFile);
      }

      const updatedUser = await api("/auth/profile", {
        method: "PUT",
        body,
      });
      onSuccess(updatedUser);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="modal-scrim"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">ACCOUNT SETTINGS</span>
            <h2>Edit profile</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="profile-photo-picker">
          <div className="profile-modal-avatar">
            {photoPreview ? (
              <img src={photoPreview} alt="Profile preview" />
            ) : (
              <UserRound size={23} />
            )}
          </div>
          <div className="profile-photo-actions">
            <label className="photo-picker-button">
              <ImagePlus size={15} />
              Choose photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={choosePhoto}
              />
            </label>
            {(photoPreview || photoFile) && (
              <button
                type="button"
                className="remove-photo-button"
                onClick={() => {
                  setPhotoFile(null);
                  update("avatar_url", "");
                }}
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
            <small>JPG, PNG, or WebP · up to 2 MB</small>
          </div>
        </div>

        <div className="modal-fields">
          <label>
            Full name
            <input
              value={form.full_name}
              onChange={(event) => update("full_name", event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <div className="two-fields">
            <label>
              First name
              <input
                value={form.first_name}
                onChange={(event) => update("first_name", event.target.value)}
                autoComplete="given-name"
                required={requiresNameParts}
              />
            </label>
            <label>
              Last name
              <input
                value={form.last_name}
                onChange={(event) => update("last_name", event.target.value)}
                autoComplete="family-name"
                required={requiresNameParts}
              />
            </label>
          </div>
          <label>
            Phone
            <input
              type="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              autoComplete="tel"
            />
          </label>
        </div>

        {error && <div className="error-box">{error}</div>}

        <div className="modal-foot">
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </form>
    </div>
  );
}
