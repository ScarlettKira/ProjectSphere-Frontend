import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import nebula from '../assets/nebula-ui.png';
import eco from '../assets/eco-predictor.png';
import drone from '../assets/aero-drone.png';
import '../dashboard.css';

const seedProjects = [
  { id: 1, title: 'Nebula UI Kit', tags: ['UI/UX', 'Senior Year'], description: 'A comprehensive design system focusing on spatial interfaces and glassmorphic experiences.', author: 'Alex Santos', initials: 'AS', image: nebula },
  { id: 2, title: 'Eco-Predictor', tags: ['Data Science'], description: 'Machine learning models predicting local climate anomalies using open-source data.', author: 'Mia Chen', initials: 'MC', image: eco },
  { id: 3, title: 'Aero-Drone V2', tags: ['Engineering'], description: 'A lightweight, energy-efficient drone chassis designed for rapid urban deployment.', author: 'James Doe', initials: 'JD', image: drone },
];

const recent = [
  { id: 1, title: 'Neural Network Data Visualizer', description: 'Designing a mobile application to track and encourage meaningful learning.', icon: '↗', tone: 'violet' },
  { id: 2, title: 'Mobile Learning Companion', description: 'A student-focused application for courses, goals, and study activities.', icon: '▣', tone: 'pink' },
];

function Sidebar({ active, setActive }) {
  const navigate = useNavigate();
  const items = [['dashboard','▦','Dashboard'],['projects','▤','Projects'],['bookmarks','♡','Bookmarks'],['history','◷','History']];
  return <aside className="dash-sidebar">
    <button className="upload-btn"><span>Upload Project</span><b>↥</b></button>
    <div className="side-rule" />
    <nav>{items.map(([id,icon,label]) => <button key={id} className={active===id?'active':''} onClick={()=>setActive(id)}><span>{icon}</span>{label}</button>)}</nav>
    <div className="side-bottom">
      <button onClick={()=>setActive('settings')}><span>⚙</span>Settings</button>
      <div className="side-rule" />
      <button onClick={()=>navigate('/login')}><span>⇥</span>Log Out</button>
    </div>
  </aside>;
}

function Topbar({ search, setSearch }) {
  return <header className="dash-topbar">
    <div className="dash-brand"><img src={logo} alt=""/><div><small>PROJECT</small><strong>SPHERE</strong></div></div>
    <label className="dash-search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search for Projects, Users, or Tags..." /></label>
    <div className="dash-user"><button className="bell">♧<i/></button><span className="vline"/><b className="avatar">JJ</b><div><strong>John John</strong><small>Computer Science</small></div><span>⌄</span></div>
  </header>;
}

function Stat({ kind, icon, badge, label, value }) { return <article className={`stat ${kind}`}><i/><div className="stat-top"><b>{icon}</b><span>{badge}</span></div><small>{label}</small>{kind==='weekly'?<button>{value}</button>:<strong>{value}</strong>}</article>; }

function Card({ p, toggleLike, toggleBookmark }) { return <article className="dash-card">
  <div className="card-img"><img src={p.image} alt={p.title}/><button onClick={()=>toggleBookmark(p.id)}>{p.bookmarked?'◆':'◇'}</button></div>
  <div className="card-body"><div className="tags">{p.tags.map(t=><span key={t}>{t}</span>)}</div><h3>{p.title}</h3><p>{p.description}</p><footer><b>{p.initials}</b><strong>{p.author}</strong><button onClick={()=>toggleLike(p.id)}>{p.liked?'♥':'♡'}</button></footer></div>
</article>; }

export default function Dashboard() {
  const [active,setActive]=useState('dashboard'); const [search,setSearch]=useState(''); const [projects,setProjects]=useState(seedProjects);
  const shown=useMemo(()=>projects.filter(p=>`${p.title} ${p.description} ${p.author} ${p.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase().trim())),[projects,search]);
  const toggle=(id,key)=>setProjects(v=>v.map(p=>p.id===id?{...p,[key]:!p[key]}:p));
  return <div className="dash-page"><Topbar search={search} setSearch={setSearch}/><div className="dash-layout"><Sidebar active={active} setActive={setActive}/><main className="dash-main">
    <section className="welcome"><h1>Welcome back, <span>John John!</span></h1><p>Here is an overview of your academic journey and project impact.</p></section>
    <section className="stats"><Stat kind="projects" icon="▰" badge="+2 this month" label="Total Projects" value="30"/><Stat kind="likes" icon="♥" badge="+450 this week" label="Total Likes" value="3.4k"/><Stat kind="weekly" icon="▰" badge="↗ 7 Projects" label="The Projects of the Week" value="Explore"/></section>
    <section className="dash-section"><div className="section-head"><h2>Trending Projects</h2><button>View all →</button></div><div className="cards">{shown.map(p=><Card key={p.id} p={p} toggleLike={id=>toggle(id,'liked')} toggleBookmark={id=>toggle(id,'bookmarked')}/>)}</div>{!shown.length&&<p className="empty">No projects match “{search}”.</p>}</section>
    <section className="dash-section recent"><div className="section-head"><h2><span>◷</span> Recently Uploaded Projects</h2><button>View all →</button></div><div className="recent-head"><span>Projects</span><span>Category</span><span>Uploaded By</span><span>Date</span><span>Action</span></div>{recent.map(r=><article className="recent-row" key={r.id}><div className={`recent-icon ${r.tone}`}>{r.icon}</div><div><h3>{r.title}</h3><p>{r.description}</p></div><div className="chips"><span>AI & ML</span><span>Final Year</span></div><div className="people"><b>JJ</b><b>AL</b></div><time>1.1.2026</time><button>⋮</button></article>)}</section>
  </main></div></div>;
}
