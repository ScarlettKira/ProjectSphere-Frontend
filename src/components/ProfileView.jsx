import { useState } from 'react';
import { Folder, Heart, MoreHorizontal } from 'lucide-react';
import EditProfileModal from './EditProfileModal.jsx';

export const initialProfile = {
  name: 'Hsu Yadanar Htoo',
  rollNumber: '2023-MIIT-CSE-022',
  department: 'Computer Science Engineering',
  email: '2023-miit-cse-022@miit.edu.mm',
  username: 'miit_cse_000',
  classYear: '2023',
  birthday: '2004-10-22',
  phone: '(+95)9123456789',
  address: 'Mandalay',
  bio: '',
  avatar: '',
};

export const guestProfile = {
  name: 'Guest user',
  rollNumber: 'Guest account',
  department: 'Explore Project Sphere',
  email: '',
  username: 'guest',
  classYear: '',
  birthday: '',
  phone: '',
  address: '',
  bio: 'Sign in with a student account to create your profile and share projects.',
  avatar: '',
};

export default function ProfileView({ projects, profile, likes = '3.4k', isGuest = false, onLike, onProfileChange, onEditProject, onDeleteProject }) {
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [openProjectMenu, setOpenProjectMenu] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [projectDraft, setProjectDraft] = useState({ title: '', description: '', tag: '' });
  const profileProjects = isGuest ? [] : projects.filter(project => project.profileOwned);
  const save = event => { event.preventDefault(); onProfileChange(draft); setEditing(false); };
  const beginProjectEdit = project => {
    setProjectDraft({ title: project.title, description: project.description, tag: project.tags[0] || '' });
    setEditingProject(project.id);
    setOpenProjectMenu(null);
  };
  const saveProject = event => {
    event.preventDefault();
    onEditProject(editingProject, { title: projectDraft.title.trim(), description: projectDraft.description.trim(), tags: [projectDraft.tag.trim() || 'Project'] });
    setEditingProject(null);
  };
  const deleteProject = project => {
    if (window.confirm(`Delete “${project.title}”? This action cannot be undone.`)) onDeleteProject(project.id);
    setOpenProjectMenu(null);
  };
  const birthday = profile.birthday ? new Date(`${profile.birthday}T00:00:00`) : null;
  const today = new Date();
  const birthdayPassedThisYear = birthday && (today.getMonth() > birthday.getMonth()
    || (today.getMonth() === birthday.getMonth() && today.getDate() >= birthday.getDate()));
  const age = birthday ? Math.max(0, today.getFullYear() - birthday.getFullYear() - (birthdayPassedThisYear ? 0 : 1)) : null;
  const formatLikes = count => {
    if (count < 1000) return String(count);
    const compact = (count / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    return `${compact}k`;
  };

  return <section className="profile-view">
    <div className="profile-summary">
      <div className="profile-portrait" aria-label={`${profile.name}'s profile picture`}>{profile.avatar ? <img src={profile.avatar} alt=""/> : profile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
      <div className="profile-identity"><h1>{profile.name}</h1><strong>{profile.rollNumber}</strong><span>{profile.department}</span></div>
      <div className="profile-stats">
        <div><Folder className="profile-project-icon" fill="currentColor" aria-hidden="true"/><b>{profileProjects.length}</b><span>Projects</span></div>
        <div><Heart className="profile-like-icon" fill="currentColor" aria-hidden="true"/><b>{isGuest ? 0 : likes}</b><span>Likes</span></div>
      </div>
    </div>

    {!isGuest && <button type="button" className="profile-edit" onClick={() => { setDraft(profile); setEditing(true); }}>Edit Profile</button>}
    <div className="profile-information">
      <div className="profile-details">
        <div><span>Email</span><strong>{profile.email || 'Not available'}</strong></div>
        <div><span>Birthday</span><strong>{birthday ? `${birthday.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} (${age} years old)` : 'Not available'}</strong></div>
        <div><span>Class of Year</span><strong>{profile.classYear || 'Not available'}</strong></div>
        <div><span>Address</span><strong>{profile.address || 'Not provided'}</strong></div>
      </div>
      <div className="profile-bio"><span>Description</span><p>{profile.bio || 'About me.........'}</p></div>
    </div>

    {editing && <EditProfileModal draft={draft} setDraft={setDraft} onSave={save} onClose={() => setEditing(false)}/>}
    <div className="profile-projects" aria-label="Profile projects">{profileProjects.map(project => <article key={project.id}>
      <img src={project.image} alt=""/><div><span>{project.tags[0]}</span><button type="button" aria-label={`More options for ${project.title}`} aria-expanded={openProjectMenu === project.id} onClick={() => setOpenProjectMenu(current => current === project.id ? null : project.id)}><MoreHorizontal/></button>{openProjectMenu === project.id && <div className="profile-project-menu" role="menu"><button type="button" role="menuitem" onClick={() => beginProjectEdit(project)}>Edit</button><button type="button" role="menuitem" onClick={() => deleteProject(project)}>Delete</button></div>}<h2>{project.title}</h2><p>{project.description}</p><button type="button" className={`profile-project-likes ${project.liked ? 'liked' : ''}`} aria-label={`${project.liked ? 'Unlike' : 'Like'} ${project.title}`} aria-pressed={Boolean(project.liked)} onClick={() => onLike(project.id)}><Heart fill={project.liked ? 'currentColor' : 'none'} aria-hidden="true"/>{formatLikes((project.likeCount || 0) + (project.liked ? 1 : 0))}</button></div>
    </article>)}</div>
    {editingProject && <div className="profile-project-modal" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setEditingProject(null); }}><form role="dialog" aria-modal="true" aria-labelledby="edit-project-title" onSubmit={saveProject}><button type="button" className="profile-project-close" aria-label="Close project editor" onClick={() => setEditingProject(null)}>×</button><h2 id="edit-project-title">Edit Project</h2><label><span>Project title</span><input required value={projectDraft.title} onChange={event => setProjectDraft(current => ({ ...current, title: event.target.value }))}/></label><label><span>Category</span><input required value={projectDraft.tag} onChange={event => setProjectDraft(current => ({ ...current, tag: event.target.value }))}/></label><label><span>Description</span><textarea required value={projectDraft.description} onChange={event => setProjectDraft(current => ({ ...current, description: event.target.value }))}/></label><button type="submit" className="profile-project-save">Save Changes</button></form></div>}
  </section>;
}
