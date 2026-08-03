import { useState } from "react";

function ChangePasswordModal({ onClose }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [visibleFields, setVisibleFields] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  function toggleVisibility(field) {
    setVisibleFields((fields) => ({ ...fields, [field]: !fields[field] }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = formData.get("newPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("New password and confirmation password must match.");
      return;
    }

    setIsError(false);
    setMessage("Password details are valid. Connect this form to the backend to save the change.");
  }

  return (
    <div className="password-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="password-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="change-password-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button className="modal-close-button" type="button" onClick={onClose} aria-label="Close change password form">
          ×
        </button>
        <h2 id="change-password-title">Change Password</h2>
        <p>Choose a strong new password for your account.</p>

        <form onSubmit={handleSubmit} className="password-form">
          <label>
            Current password
            <span className="password-input-wrapper">
              <input name="currentPassword" type={visibleFields.currentPassword ? "text" : "password"} autoComplete="current-password" required />
              <button type="button" className="password-visibility-button" onClick={() => toggleVisibility("currentPassword")} aria-label={visibleFields.currentPassword ? "Hide current password" : "Show current password"}>
                <EyeIcon visible={visibleFields.currentPassword} />
              </button>
            </span>
          </label>
          <label>
            New password
            <span className="password-input-wrapper">
              <input name="newPassword" type={visibleFields.newPassword ? "text" : "password"} autoComplete="new-password" minLength="8" required />
              <button type="button" className="password-visibility-button" onClick={() => toggleVisibility("newPassword")} aria-label={visibleFields.newPassword ? "Hide new password" : "Show new password"}>
                <EyeIcon visible={visibleFields.newPassword} />
              </button>
            </span>
          </label>
          <label>
            Confirm new password
            <span className="password-input-wrapper">
              <input name="confirmPassword" type={visibleFields.confirmPassword ? "text" : "password"} autoComplete="new-password" minLength="8" required />
              <button type="button" className="password-visibility-button" onClick={() => toggleVisibility("confirmPassword")} aria-label={visibleFields.confirmPassword ? "Hide confirmation password" : "Show confirmation password"}>
                <EyeIcon visible={visibleFields.confirmPassword} />
              </button>
            </span>
          </label>

          {message && <p className={`password-form-message ${isError ? "password-form-error" : ""}`}>{message}</p>}

          <div className="password-form-actions">
            <button type="button" className="cancel-password-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="save-password-button">Update Password</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function EyeIcon({ visible }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.5" />
      {!visible && <path d="M4 4 20 20" />}
    </svg>
  );
}

export default ChangePasswordModal;
