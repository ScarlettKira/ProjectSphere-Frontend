import { useState } from "react";

function ProfileVisibilityModal({ onClose }) {
  const [visibility, setVisibility] = useState("public");
  const [saved, setSaved] = useState(false);

  function handleSave(event) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <div className="password-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="password-modal visibility-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-visibility-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close-button" type="button" onClick={onClose} aria-label="Close profile visibility form">×</button>
        <h2 id="profile-visibility-title">Profile Visibility</h2>
        <p>Choose who can see your profile and shared work.</p>

        <form onSubmit={handleSave} className="visibility-form">
          <label className={`visibility-option ${visibility === "public" ? "visibility-option-selected" : ""}`}>
            <input type="radio" name="visibility" value="public" checked={visibility === "public"} onChange={() => setVisibility("public")} />
            <span>
              <strong>Public</strong>
              <small>Anyone on Project Sphere can view your profile.</small>
            </span>
          </label>

          <label className={`visibility-option ${visibility === "private" ? "visibility-option-selected" : ""}`}>
            <input type="radio" name="visibility" value="private" checked={visibility === "private"} onChange={() => setVisibility("private")} />
            <span>
              <strong>Private</strong>
              <small>Only you can view your profile and projects.</small>
            </span>
          </label>

          {saved && <p className="password-form-message">Visibility preference saved locally.</p>}

          <div className="password-form-actions">
            <button type="button" className="cancel-password-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="save-password-button">Save Changes</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProfileVisibilityModal;
