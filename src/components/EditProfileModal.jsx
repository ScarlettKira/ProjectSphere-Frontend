import { Camera, X } from 'lucide-react';

export default function EditProfileModal({ draft, setDraft, onSave, onClose, saving, error }) {
  const update = event => setDraft(current => ({ ...current, [event.target.name]: event.target.value }));
  const choosePhoto = event => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setDraft(current => ({ ...current, avatar: String(reader.result || ''), profileImageFile: file }));
    });
    reader.readAsDataURL(file);
  };
  const initials = draft.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();

  return <div className="edit-profile-page" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form role="dialog" aria-modal="true" aria-label="Edit profile" onSubmit={onSave}>
      <i className="edit-profile-orb top"/><i className="edit-profile-orb bottom"/>
      <button type="button" className="edit-profile-close" aria-label="Close edit profile" onClick={onClose} disabled={saving}><X/></button>
      <label className="edit-avatar"><span>{draft.avatar ? <img src={draft.avatar} alt="Profile preview"/> : initials}</span><b><Camera/><input type="file" accept="image/*" onChange={choosePhoto}/></b></label>
      <div className="edit-profile-fields">
        <label><span>Name</span><input required name="name" value={draft.name} onChange={update}/></label>
        <label><span>Email</span><input required type="email" name="email" value={draft.email} onChange={update}/></label>
        <label><span>Class of Year</span><input required inputMode="numeric" name="classYear" value={draft.classYear || ''} onChange={update} placeholder="2024"/></label>
        <label><span>Major</span><input required name="major" value={draft.major || ''} onChange={update} placeholder="Computer Science Engineering"/></label>
        <label><span>Roll Number</span><input required name="rollNumber" value={draft.rollNumber || ''} onChange={update} placeholder="2024-MIIT-CSE-001"/></label>
        <label><span>Date Of Birth</span><input required type="date" name="birthday" value={draft.birthday} onChange={update}/></label>
        <label><span>Address</span><input name="address" value={draft.address || ''} onChange={update} placeholder="Your address"/></label>
        <label><span>Description</span><textarea name="bio" value={draft.bio || ''} onChange={update} placeholder="About me..." rows="4"/></label>
      </div>
      {error && <p className="profile-project-error" role="alert">{error}</p>}
      <button type="submit" className="edit-profile-done" disabled={saving}>{saving ? 'Saving...' : 'Done'}</button>
    </form>
  </div>;
}
