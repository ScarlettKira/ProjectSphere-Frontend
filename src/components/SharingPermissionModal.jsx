import { useState } from "react";

const options = [
  {
    value: "anyone",
    title: "Allow sharing",
    description: "Anyone who can view your project can share it with others.",
  },
  {
    value: "approval",
    title: "Ask for approval",
    description: "Other users must ask for your permission before sharing a project.",
  },
  {
    value: "only-me",
    title: "Only me",
    description: "Only you can share your projects.",
  },
];

function SharingPermissionModal({ onClose }) {
  const [permission, setPermission] = useState("approval");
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
        aria-labelledby="sharing-permission-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close-button" type="button" onClick={onClose} aria-label="Close sharing permission form">×</button>
        <h2 id="sharing-permission-title">Projects Sharing Permission</h2>
        <p>Set rules for other users who want to share your projects.</p>

        <form onSubmit={handleSave} className="visibility-form">
          {options.map((option) => (
            <label className={`visibility-option ${permission === option.value ? "visibility-option-selected" : ""}`} key={option.value}>
              <input type="radio" name="sharingPermission" value={option.value} checked={permission === option.value} onChange={() => setPermission(option.value)} />
              <span>
                <strong>{option.title}</strong>
                <small>{option.description}</small>
              </span>
            </label>
          ))}

          {saved && <p className="password-form-message">Sharing preference saved locally.</p>}

          <div className="password-form-actions">
            <button type="button" className="cancel-password-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="save-password-button">Save Changes</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default SharingPermissionModal;
