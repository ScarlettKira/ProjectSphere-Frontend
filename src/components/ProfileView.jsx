import { useEffect, useState } from 'react';
import { CakeSlice, Heart, Mail, MapPin, MoreVertical, Plus, SquarePen, Trash2, UserPlus } from 'lucide-react';
import EditProfileModal from './EditProfileModal.jsx';
import { getProject } from '../api/projects.js';
import { addCollaborator, removeCollaborator } from '../api/collaborators.js';
import { listCategories } from '../api/categories.js';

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
            <strong>{profile.rollNumber || 'Roll number not provided'}</strong>
            <span>{profile.major || 'Major not provided'}</span>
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
        <img src={project.image} alt={project.title}/><div><span>{project.tags?.[0] || 'Project'}</span>{(project.batchLabels?.length ? project.batchLabels : [project.batchLabel].filter(Boolean)).map(label => <span className="profile-batch-tag" key={label}>{label}</span>)}<button type="button" className="profile-card-menu" aria-label={`More options for ${project.title}`} aria-expanded={actionMenuProjectId === project.id} onClick={event => { event.stopPropagation(); setActionMenuProjectId(current => current === project.id ? null : project.id); }}><MoreVertical/></button>{actionMenuProjectId === project.id && <div className="profile-project-menu" role="menu" onClick={event => event.stopPropagation()}><button type="button" role="menuitem" onClick={() => { setManagedProject(project); setActionMenuProjectId(null); }}>Edit</button><button type="button" role="menuitem" onClick={async () => { if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return; try { await onDeleteProject(project.id); setActionMenuProjectId(null); } catch (error) { alert(error.message || 'Unable to delete project.'); } }}>Delete</button></div>}<h2>{project.title}</h2><p>{project.tagline || project.description}</p><button type="button" className={`profile-project-likes ${project.liked ? 'liked' : ''}`} onClick={event => { event.stopPropagation(); onLike(project.id); }}><Heart fill={project.liked ? 'currentColor' : 'none'}/>{project.favorite_count || 0}</button></div>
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
  const [members, setMembers] = useState(project.collaborators || []);
  const [member, setMember] = useState('');
  const [memberRole, setMemberRole] = useState('Member');
  const [memberSaving, setMemberSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  const refreshMembers = async () => {
    const details = await getProject(project.id);
    setMembers(details.collaborators || []);
  };

  useEffect(() => {
    refreshMembers().catch(error => setMessage(error.message || 'Unable to load project members.'));
  }, [project.id]);

  useEffect(() => {
    listCategories()
      .then(result => setCategories(result?.categories || []))
      .catch(error => setMessage(error.message || 'Unable to load categories.'));
  }, []);

  const addMember = async () => {
    if (!member.trim()) return;
    setMemberSaving(true); setMessage('');
    try {
      await addCollaborator({ projectId: project.id, member: member.trim(), role: memberRole });
      await refreshMembers();
      setMember('');
      setMemberRole('Member');
    } catch (error) { setMessage(error.message || 'Unable to add project member.'); }
    finally { setMemberSaving(false); }
  };

  const removeMember = async userId => {
    setMemberSaving(true); setMessage('');
    try {
      await removeCollaborator({ projectId: project.id, userId });
      setMembers(current => current.filter(item => Number(item.user_id) !== Number(userId)));
    } catch (error) { setMessage(error.message || 'Unable to remove project member.'); }
    finally { setMemberSaving(false); }
  };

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
      <label>Category<select required name="category_id" value={form.category_id} onChange={update}>{categories.map(category => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}</select></label>
      <label>Technologies<input name="technologies_used" value={form.technologies_used} onChange={update} placeholder="React, PHP, MySQL"/></label>
      <fieldset className="profile-project-members">
        <legend>Project Members</legend>
        <div className="profile-member-add"><input value={member} onChange={event => setMember(event.target.value)} placeholder="Username or email" aria-label="Member username or email"/><select value={memberRole} onChange={event => setMemberRole(event.target.value)} aria-label="Member role"><option>Member</option><option>Developer</option><option>UI Designer</option><option>Project Lead</option></select><button type="button" onClick={addMember} disabled={memberSaving || !member.trim()} aria-label="Add project member"><UserPlus/></button></div>
        <div className="profile-member-list">{members.map(item => <article key={item.user_id}><b>{item.username?.slice(0, 2).toUpperCase()}</b><span><strong>{item.username}</strong><small>{item.role}</small></span><button type="button" onClick={() => removeMember(item.user_id)} disabled={memberSaving} aria-label={`Remove ${item.username}`}><Trash2/></button></article>)}{!members.length && <p>No project members yet.</p>}</div>
      </fieldset>
      {message && <p className="profile-project-error" role="alert">{message}</p>}
      <div className="profile-project-actions"><button type="button" className="profile-project-delete" onClick={removeProject} disabled={saving}>Delete Project</button><button type="submit" className="profile-project-save" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button></div>
    </form>
  </div>;
}
