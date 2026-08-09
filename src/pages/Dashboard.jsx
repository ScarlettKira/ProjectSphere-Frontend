import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Bookmark, BookmarkCheck, ChevronDown, Clock3, Folder, Heart, Menu, MonitorSmartphone, Rocket, Search } from 'lucide-react';
import DashboardSidebar from '../components/DashboardSidebar.jsx';
import ProjectsView from '../components/ProjectsView.jsx';
import BookmarksView from '../components/BookmarksView.jsx';
import SettingsView from '../components/SettingsView.jsx';
import HistoryView from '../components/HistoryView.jsx';
import ProjectDetailView from '../components/ProjectDetailView.jsx';
import UploadProjectView from '../components/UploadProjectView.jsx';
import ProfileView, { guestProfile, initialProfile } from '../components/ProfileView.jsx';
import logo from '../assets/logo.png';
import nebula from '../assets/nebula-ui.png';
import eco from '../assets/eco-predictor.png';
import drone from '../assets/aero-drone.png';
import '../dashboard.css';
import '../dashboard-special-pages.css';

const seedProjects = [
  { id: 1, title: 'Nebula UI Kit', tags: ['UI/UX', 'Senior Year'], description: 'A comprehensive design system focusing on spatial interfaces and glassmorphic experiences.', author: 'Alex Santos', initials: 'AS', image: nebula, trending: true, profileOwned: true, likeCount: 1200 },
  { id: 2, title: 'Eco-Predictor', tags: ['Data Science'], description: 'Machine learning models predicting local climate anomalies using open-source data.', author: 'Mia Chen', initials: 'MC', image: eco, trending: true, profileOwned: true, likeCount: 2200 },
  { id: 3, title: 'Aero-Drone V2', tags: ['Engineering'], description: 'A lightweight, energy-efficient drone chassis designed for rapid urban deployment.', author: 'James Doe', initials: 'JD', image: drone, trending: true },
];

const seedRecent = [
  { id: 1, title: 'Neural Network Data Visualizer', description: 'Designing a mobile application to track and encourage...', category: 'AI & ML', level: 'Final Year', icon: Rocket, tone: 'violet', image: nebula, uploadedAt: '2026-01-01T00:00:00' },
  { id: 2, title: 'Neural Network Data Visualizer', description: 'Designing a mobile application to track and encourage...', category: 'AI & ML', level: 'Final Year', icon: MonitorSmartphone, tone: 'pink', image: eco, uploadedAt: '2026-01-01T00:00:00' },
];

const historyFilters = ['All', 'AI', 'Web Development', 'UI/UX', 'Robotics'];
const totalLikes = '3.4k';

const formatUploadDate = value => new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
}).format(new Date(value));

function Topbar({ search, setSearch, active, historyFilter, setHistoryFilter, bookmarkQuery, setBookmarkQuery, onProfile, onNavigate, profile, isGuest }) {
  let center = <label className="dash-search"><Search size={20}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search for Projects, Users, or Tags..."/></label>;
  if (active === 'history') center = <div className="history-topbar-center"><h1>Watch History</h1><div className="history-filters" aria-label="Filter history by category">{historyFilters.map(item => <button key={item} className={historyFilter === item ? 'active' : ''} onClick={() => setHistoryFilter(item)}>{item}</button>)}</div></div>;
  if (active === 'bookmarks') center = <div className="bookmarks-topbar-center"><div><h1>My Bookmarks</h1><p>Here is the collection of cosmic innovations &amp; academic breakthroughs...</p></div><label><Search size={18}/><input type="search" value={bookmarkQuery} onChange={event => setBookmarkQuery(event.target.value)} placeholder="Search saved projects..."/></label></div>;
  if (active === 'profile') center = <nav className="profile-top-nav" aria-label="Profile navigation">{['dashboard', 'projects', 'bookmarks', 'history'].filter(page => !isGuest || !['bookmarks', 'history'].includes(page)).map(page => <button key={page} onClick={() => onNavigate(page)}>{page[0].toUpperCase() + page.slice(1)}</button>)}</nav>;
  const initials = profile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
  return <header className="dash-topbar"><div className="dash-brand"><img src={logo} alt="Project Sphere"/><div><small>PROJECT</small><strong>SPHERE</strong></div></div>{center}<div className="dash-user"><button className="bell" aria-label="Notifications"><Bell size={20}/><i/></button><span className="vline"/><button type="button" className="dash-profile-trigger" onClick={onProfile} aria-label={`Open ${profile.name}'s profile`}><b className="avatar">{profile.avatar ? <img src={profile.avatar} alt=""/> : initials}</b><span><strong>{profile.name}</strong><small>{profile.department}</small></span><ChevronDown size={18}/></button></div></header>;
}

function Stat({ kind, badge, label, value }) {
  return <article className={`stat ${kind}`}><i/><div className="stat-top"><b>{kind === 'likes' ? <Heart fill="currentColor"/> : <Folder fill="currentColor"/>}</b><span>{badge}</span></div><small>{label}</small>{kind === 'weekly' ? <button>{value}</button> : <strong>{value}</strong>}</article>;
}

function Card({ project, onLike, onBookmark, onOpen }) {
  return <article className="dash-card clickable-card" role="button" tabIndex="0" onClick={() => onOpen(project.id)} onKeyDown={event => { if (event.key === 'Enter') onOpen(project.id); }}><div className="card-img"><img src={project.image} alt={project.title}/><button className={project.bookmarked ? 'bookmarked' : ''} aria-label="Toggle bookmark" onClick={event => { event.stopPropagation(); onBookmark(project.id); }}>{project.bookmarked ? <BookmarkCheck fill="currentColor"/> : <Bookmark/>}</button></div><div className="card-body"><div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div><h3>{project.title}</h3><p>{project.description}</p><footer><b>{project.initials}</b><strong>{project.author}</strong><button aria-label="Toggle like" onClick={event => { event.stopPropagation(); onLike(project.id); }}><Heart fill={project.liked ? 'currentColor' : 'none'}/></button></footer></div></article>;
}

function DashboardOverview({ projects, recentProjects, search, isGuest, onLike, onBookmark, onOpen, onOpenRecent, onEditRecent, onDeleteRecent }) {
  const [openRecentMenu, setOpenRecentMenu] = useState(null);
  const [editingRecent, setEditingRecent] = useState(null);
  const [recentDraft, setRecentDraft] = useState({ title: '', description: '', category: '' });
  const beginRecentEdit = item => { setRecentDraft({ title: item.title, description: item.description, category: item.category }); setEditingRecent(item.id); setOpenRecentMenu(null); };
  const saveRecent = event => { event.preventDefault(); onEditRecent(editingRecent, { title: recentDraft.title.trim(), description: recentDraft.description.trim(), category: recentDraft.category.trim() }); setEditingRecent(null); };
  const deleteRecent = item => { if (window.confirm(`Delete “${item.title}”? This action cannot be undone.`)) onDeleteRecent(item.id); setOpenRecentMenu(null); };
  return <>
    <section className="welcome"><h1>Welcome back, <span>{isGuest ? 'Guest user' : 'Hsu Yadanar Htoo'}!</span></h1><p>Here is an overview of your academic journey and project impact.</p></section>
    <section className={`stats ${isGuest ? 'guest-stats' : ''}`}><Stat kind="projects" badge="+2 this month" label="Total Projects" value="30"/>{!isGuest && <Stat kind="likes" badge="+450 this week" label="Total Likes" value={totalLikes}/>}<Stat kind="weekly" badge="↗ 7 Projects" label="The Projects of the Week" value="Explore"/></section>
    <section className="dash-section"><div className="section-head"><h2>Trending Projects</h2><button>View all <span>→</span></button></div><div className="cards">{projects.map(project => <Card key={project.id} project={project} onLike={onLike} onBookmark={onBookmark} onOpen={onOpen}/>)}</div>{!projects.length && <p className="empty">No projects match “{search}”.</p>}</section>
    {!isGuest && <section className="dash-section recent">
      <div className="section-head"><h2><Clock3/> Recently Uploaded Projects</h2><button>View all <span>→</span></button></div>
      <div className="recent-head"><span>Projects</span><span>Category</span><span>Uploaded By</span><span>Date</span><span>Action</span></div>
      {recentProjects.map(item => {
        const Icon = item.icon;
        return <article className="recent-row recent-row-clickable" key={item.id} role="button" tabIndex="0" onClick={() => onOpenRecent(item.id)} onKeyDown={event => { if (event.key === 'Enter') onOpenRecent(item.id); }}>
          <div className={`recent-icon ${item.tone}`}><Icon/></div>
          <div><h3>{item.title}</h3><p>{item.description}</p></div>
          <div className="chips"><span>{item.category}</span><span>{item.level}</span></div>
          <div className="people">{(item.uploaderInitials || ['JJ', 'AL']).map(initials => <b key={initials}>{initials}</b>)}</div>
          <time dateTime={item.uploadedAt}>{formatUploadDate(item.uploadedAt)}</time>
          <div className="recent-actions" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
            <button type="button" aria-label={`More options for ${item.title}`} aria-expanded={openRecentMenu === item.id} onClick={() => setOpenRecentMenu(current => current === item.id ? null : item.id)}><Menu/></button>
            {openRecentMenu === item.id && <div className="recent-project-menu" role="menu"><button type="button" role="menuitem" onClick={() => beginRecentEdit(item)}>Edit</button><button type="button" role="menuitem" onClick={() => deleteRecent(item)}>Delete</button></div>}
          </div>
        </article>;
      })}
    </section>}
    {editingRecent && <div className="profile-project-modal" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setEditingRecent(null); }}><form role="dialog" aria-modal="true" aria-labelledby="edit-recent-title" onSubmit={saveRecent}><button type="button" className="profile-project-close" aria-label="Close project editor" onClick={() => setEditingRecent(null)}>×</button><h2 id="edit-recent-title">Edit Project</h2><label><span>Project title</span><input required value={recentDraft.title} onChange={event => setRecentDraft(current => ({ ...current, title: event.target.value }))}/></label><label><span>Category</span><input required value={recentDraft.category} onChange={event => setRecentDraft(current => ({ ...current, category: event.target.value }))}/></label><label><span>Description</span><textarea required value={recentDraft.description} onChange={event => setRecentDraft(current => ({ ...current, description: event.target.value }))}/></label><button type="submit" className="profile-project-save">Save Changes</button></form></div>}
  </>;
}

export default function Dashboard() {
  const location = useLocation();
  const isGuest = location.state?.isGuest ?? sessionStorage.getItem('project-sphere-session-type') === 'guest';
  const [active, setActive] = useState('dashboard');
  const [profile, setProfile] = useState(() => isGuest ? guestProfile : initialProfile);
  const [search, setSearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState('All');
  const [bookmarkQuery, setBookmarkQuery] = useState('');
  const [recentProjects, setRecentProjects] = useState(seedRecent);
  const [projects, setProjects] = useState(() => {
    let savedIds = [];
    try { savedIds = JSON.parse(localStorage.getItem('project-sphere-bookmarks') || '[]'); } catch { savedIds = []; }
    return seedProjects.map(project => ({ ...project, bookmarked: savedIds.includes(project.id) }));
  });
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedRecentId, setSelectedRecentId] = useState(null);
  const shown = useMemo(() => projects.filter(project => `${project.title} ${project.description} ${project.author} ${project.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase().trim())), [projects, search]);
  const trendingShown = useMemo(() => shown.filter(project => project.trending), [shown]);
  const toggle = (id, key) => setProjects(items => items.map(project => project.id === id ? { ...project, [key]: !project[key] } : project));
  const onLike = id => toggle(id, 'liked');
  const onBookmark = id => toggle(id, 'bookmarked');
  const uploadProject = project => {
    const id = Date.now();
    const uploadedAt = new Date().toISOString();
    const initials = profile.name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase();
    const newProject = { ...project, id, author: profile.name, initials, image: project.image || nebula, profileOwned: true, likeCount: 0 };
    const recentProject = {
      ...newProject,
      category: project.category || project.tags[0] || 'Other',
      level: project.tags[0] || 'New Project',
      icon: Rocket,
      tone: 'violet',
      uploaderInitials: [initials],
      uploadedAt,
    };

    setProjects(items => [newProject, ...items]);
    setRecentProjects(items => [recentProject, ...items]);
    setActive('dashboard');
  };
  useEffect(() => {
    localStorage.setItem('project-sphere-bookmarks', JSON.stringify(projects.filter(project => project.bookmarked).map(project => project.id)));
  }, [projects]);

  let content = <DashboardOverview projects={trendingShown} recentProjects={recentProjects} search={search} isGuest={isGuest} onLike={onLike} onBookmark={onBookmark} onOpen={setSelectedProjectId} onOpenRecent={setSelectedRecentId} onEditRecent={(id, changes) => setRecentProjects(items => items.map(item => item.id === id ? { ...item, ...changes } : item))} onDeleteRecent={id => setRecentProjects(items => items.filter(item => item.id !== id))}/>;
  if (active === 'projects') content = <ProjectsView projects={shown} onLike={onLike} onBookmark={onBookmark} onOpen={setSelectedProjectId}/>;
  if (active === 'bookmarks' && !isGuest) content = <BookmarksView projects={projects} onLike={onLike} onBookmark={onBookmark} onOpen={setSelectedProjectId} onBrowseProjects={() => setActive('projects')} query={bookmarkQuery}/>;
  if (active === 'settings') content = <SettingsView onNavigate={page => { setSelectedProjectId(null); setSelectedRecentId(null); setActive(page); }}/>;
  if (active === 'history' && !isGuest) content = <HistoryView filter={historyFilter} setFilter={setHistoryFilter}/>;
  if (active === 'upload') content = <UploadProjectView onCancel={() => setActive('dashboard')} onUpload={uploadProject}/>;
  if (active === 'profile') content = <ProfileView projects={projects} profile={profile} likes={totalLikes} isGuest={isGuest} onLike={onLike} onProfileChange={setProfile} onEditProject={(id, changes) => setProjects(items => items.map(project => project.id === id ? { ...project, ...changes } : project))} onDeleteProject={id => setProjects(items => items.filter(project => project.id !== id))}/>;
  const selectedProject = projects.find(project => project.id === selectedProjectId);
  if (selectedProject) content = <ProjectDetailView project={selectedProject} onLike={onLike} onBookmark={onBookmark} onBack={() => setSelectedProjectId(null)}/>;
  const selectedRecent = recentProjects.find(item => item.id === selectedRecentId);
  if (selectedRecent) content = <ProjectDetailView project={{ ...selectedRecent, tags: [selectedRecent.category, selectedRecent.level] }} onLike={id => setRecentProjects(items => items.map(item => item.id === id ? { ...item, liked: !item.liked } : item))} onBookmark={id => setRecentProjects(items => items.map(item => item.id === id ? { ...item, bookmarked: !item.bookmarked } : item))} onBack={() => setSelectedRecentId(null)}/>;

  const specialMode = active === 'settings' ? 'settings-mode' : active === 'upload' ? 'upload-mode' : active === 'history' ? 'history-mode' : active === 'bookmarks' ? 'bookmarks-mode' : active === 'profile' ? 'profile-mode' : selectedProject || selectedRecent ? 'detail-mode' : '';
  const navigate = page => { setSelectedProjectId(null); setSelectedRecentId(null); setActive(page); };
  return <div className={`dash-page ${specialMode}`}><Topbar search={search} setSearch={setSearch} active={active} historyFilter={historyFilter} setHistoryFilter={setHistoryFilter} bookmarkQuery={bookmarkQuery} setBookmarkQuery={setBookmarkQuery} onProfile={() => navigate('profile')} onNavigate={navigate} profile={profile} isGuest={isGuest}/><div className="dash-layout"><DashboardSidebar active={active} onNavigate={navigate} isGuest={isGuest}/><main className="dash-main">{content}</main></div></div>;
}
