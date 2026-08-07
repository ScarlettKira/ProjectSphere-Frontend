import { Camera, X } from 'lucide-react';

export default function EditProfileModal({ draft, setDraft, onSave, onClose }) {
  const update = event => setDraft(current => ({ ...current, [event.target.name]: event.target.value }));
  const choosePhoto = event => {
    const file = event.target.files?.[0];
    if (file) setDraft(current => ({ ...current, avatar: URL.createObjectURL(file) }));
  };
  const initials = draft.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();

  return <div className="edit-profile-page" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form role="dialog" aria-modal="true" aria-label="Edit profile" onSubmit={onSave}>
      <i className="edit-profile-orb top"/><i className="edit-profile-orb bottom"/>
      <button type="button" className="edit-profile-close" aria-label="Close edit profile" onClick={onClose}><X/></button>
      <label className="edit-avatar"><span>{draft.avatar ? <img src={draft.avatar} alt="Profile preview"/> : initials}</span><b><Camera/><input type="file" accept="image/*" onChange={choosePhoto}/></b></label>
      <div className="edit-profile-fields">
        <label><span>Name</span><input required name="name" value={draft.name} onChange={update}/></label>
        <label><span>Email</span><input required type="email" name="email" value={draft.email} onChange={update}/></label>
        <label><span>Username</span><input required name="username" value={draft.username} onChange={update}/></label>
        <label><span>Date Of Birth</span><input required type="date" name="birthday" value={draft.birthday} onChange={update}/></label>
        <label><span>Phone Number</span><input type="tel" name="phone" value={draft.phone} onChange={update}/></label>
      </div>
      <button type="submit" className="edit-profile-done">Done</button>
    </form>
  </div>;
}
