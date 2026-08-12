import { useState } from 'react';
import { CakeSlice, Heart, Mail, MapPin, MoreVertical, Plus, SquarePen } from 'lucide-react';
import EditProfileModal from './EditProfileModal.jsx';

export default function ProfileView({ projects, profile, onProfileChange, onLike, onOpen, onUpload }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const birthday = profile.birthday ? new Date(`${profile.birthday}T00:00:00`) : null;
  const totalLikes = projects.reduce((total, project) => total + Number(project.favorite_count || 0), 0);
  const save = event => {
    event.preventDefault();
    onProfileChange(draft);
    setEditing(false);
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
        <img src={project.image} alt={project.title}/><div><span>{project.tags?.[0] || 'Project'}</span>{project.batchLabel && <span className="profile-batch-tag">{project.batchLabel}</span>}<MoreVertical className="profile-card-menu"/><h2>{project.title}</h2><p>{project.description}</p><button type="button" className={`profile-project-likes ${project.liked ? 'liked' : ''}`} onClick={event => { event.stopPropagation(); onLike(project.id); }}><Heart fill={project.liked ? 'currentColor' : 'none'}/>{project.favorite_count || 0}</button></div>
      </article>)}
      <button type="button" className="profile-launch-card" onClick={onUpload}><b><Plus/></b><strong>Launch New Project</strong><span>Launch your next big idea with the Project Sphere community.</span></button>
    </div>

    {editing && <EditProfileModal draft={draft} setDraft={setDraft} onSave={save} onClose={() => setEditing(false)}/>}
  </section>;
}
