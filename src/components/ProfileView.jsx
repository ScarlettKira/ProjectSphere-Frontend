import { useState } from 'react';
import { CakeSlice, Heart, Mail, MapPin, MoreVertical, Plus, SquarePen } from 'lucide-react';
import EditProfileModal from './EditProfileModal.jsx';

export default function ProfileView({ projects, profile, onProfileChange, onLike, onOpen, onUpload, onUpdateProject, onDeleteProject }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [managedProject, setManagedProject] = useState(null);
  const [actionMenuProjectId, setActionMenuProjectId] = useState(null);
  const birthday = profile.birthday ? new Date(`${profile.birthday}T00:00:00`) : null;
  const totalLikes = projects.reduce((total, project) => total + Number(project.favorite_count || 0), 0);
  const save = async event => {
    event.preventDefault();
    setProfileSaving(true);
    setProfileError('');
    try {
      await onProfileChange(draft);
      setEditing(false);
    } catch (error) {
      setProfileError(error.message || 'Unable to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  return <section className="profile-view profile-reference-layout">
    <div className="profile-overview-grid">
      <article className="profile-main-card">
        <div className="profile-heading">
          <div className="profile-portrait" aria-label={`${profile.name}'s profile picture`}>
            {profile.avatar ? <img src={profile.avatar} alt=""/> : profile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="profile-identity">
            <div className="profile-name-row"><h1>{profile.name}</h1><button type="button" onClick={() => { setDraft(profile); setEditing(true); }} aria-label="Edit profile"><SquarePen/></button></div>
            <strong>{profile.rollNumber || 'Student'}</strong>
            <span>{profile.department || 'Not provided'}</span>
            <p>Batch : <b>{profile.classYear || 'Not provided'}</b></p>
          </div>
        </div>
        <div className="profile-description"><h2>Description</h2><p>{profile.bio || 'About me.........'}</p></div>
      </article>

      <aside className="profile-side-card">
        <div className="profile-stats">
          <div><span>Projects</span><b>{projects.length}</b></div>
          <div><span>Likes</span><b>{totalLikes}</b></div>
        </div>
        <div className="profile-contact">
          <div><Mail/><span>{profile.email || 'Not available'}</span></div>
          <div><CakeSlice/><span>{birthday ? birthday.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Not available'}</span></div>
          <div><MapPin/><span>{profile.address || 'Not provided'}</span></div>
        </div>
      </aside>
    </div>

    <header className="portfolio-heading"><h2>Portfolio Universe</h2><p>Explore latest creations and get inspired.</p></header>
    <div className="profile-projects">
      {projects.map(project => <article key={project.id} className="profile-project-card" role="button" tabIndex="0" onClick={() => onOpen(project.id)} onKeyDown={event => { if (event.key === 'Enter') onOpen(project.id); }}>
        <img src={project.image} alt={project.title}/><div><span>{project.tags?.[0] || 'Project'}</span>{project.batchLabel && <span className="profile-batch-tag">{project.batchLabel}</span>}<button type="button" className="profile-card-menu" aria-label={`More options for ${project.title}`} aria-expanded={actionMenuProjectId === project.id} onClick={event => { event.stopPropagation(); setActionMenuProjectId(current => current === project.id ? null : project.id); }}><MoreVertical/></button>{actionMenuProjectId === project.id && <div className="profile-project-menu" role="menu" onClick={event => event.stopPropagation()}><button type="button" role="menuitem" onClick={() => { setManagedProject(project); setActionMenuProjectId(null); }}>Edit</button><button type="button" role="menuitem" onClick={async () => { if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return; try { await onDeleteProject(project.id); setActionMenuProjectId(null); } catch (error) { alert(error.message || 'Unable to delete project.'); } }}>Delete</button></div>}<h2>{project.title}</h2><p>{project.description}</p><button type="button" className={`profile-project-likes ${project.liked ? 'liked' : ''}`} onClick={event => { event.stopPropagation(); onLike(project.id); }}><Heart fill={project.liked ? 'currentColor' : 'none'}/>{project.favorite_count || 0}</button></div>
      </article>)}
      <button type="button" className="profile-launch-card" onClick={onUpload}><b><Plus/></b><strong>Launch New Project</strong><span>Launch your next big idea with the Project Sphere community.</span></button>
    </div>

    {editing && <EditProfileModal draft={draft} setDraft={setDraft} onSave={save} onClose={() => setEditing(false)} saving={profileSaving} error={profileError}/>}
    {managedProject && <ProjectManagementModal project={managedProject} onClose={() => setManagedProject(null)} onUpdateProject={onUpdateProject} onDeleteProject={onDeleteProject}/>}
  </section>;
}

export function ProjectManagementModal({ project, onClose, onUpdateProject, onDeleteProject }) {
  const [form, setForm] = useState({
    title: project.title || '', tagline: project.tagline || '', description: project.description || '',
    category_id: String(project.category_id || 10),
    technologies_used: project.technologies_used || project.tags?.slice(1).join(', ') || '',
    status: project.status || 'public',
  });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  const saveProject = async event => {
    event.preventDefault(); setSaving(true); setMessage('');
    try { await onUpdateProject(project.id, form); onClose(); }
    catch (error) { setMessage(error.message || 'Unable to update project.'); }
    finally { setSaving(false); }
  };

  const removeProject = async () => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setSaving(true); setMessage('');
    try { await onDeleteProject(project.id); onClose(); }
    catch (error) { setMessage(error.message || 'Unable to delete project.'); setSaving(false); }
  };

  return <div className="profile-project-modal" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form role="dialog" aria-modal="true" aria-labelledby="manage-project-title" onSubmit={saveProject}>
      <button type="button" className="profile-project-close" onClick={onClose} aria-label="Close project editor">×</button>
      <h2 id="manage-project-title">Edit Project</h2>
      <label>Title<input required maxLength="180" name="title" value={form.title} onChange={update}/></label>
      <label>Tagline<input name="tagline" value={form.tagline} onChange={update}/></label>
      <label>Description<textarea required name="description" value={form.description} onChange={update}/></label>
      <label>Category<select required name="category_id" value={form.category_id} onChange={update}><option value="1">Artificial Intelligence</option><option value="2">Web Development</option><option value="3">Mobile Application</option><option value="4">UI/UX Design</option><option value="5">Data Science</option><option value="6">Robotics</option><option value="7">Engineering</option><option value="8">Cybersecurity</option><option value="9">Internet of Things</option><option value="10">Other</option></select></label>
      <label>Technologies<input name="technologies_used" value={form.technologies_used} onChange={update} placeholder="React, PHP, MySQL"/></label>
      <label>Visibility<select name="status" value={form.status} onChange={update}><option value="public">Public</option><option value="private">Private</option></select></label>
      {message && <p className="profile-project-error" role="alert">{message}</p>}
      <div className="profile-project-actions"><button type="button" className="profile-project-delete" onClick={removeProject} disabled={saving}>Delete Project</button><button type="submit" className="profile-project-save" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button></div>
    </form>
  </div>;
}
