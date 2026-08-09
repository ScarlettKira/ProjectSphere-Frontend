import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  FolderOpen,
  Grid2X2,
  History,
  LogOut,
  Settings,
  Upload,
} from 'lucide-react';

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Grid2X2 },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
  { id: 'history', label: 'History', icon: History },
];

export default function DashboardSidebar({ active, onNavigate, isGuest = false }) {
  const navigate = useNavigate();

  return (
    <aside className="dash-sidebar">
      <button className={`upload-btn ${active === 'upload' ? 'active' : ''}`} onClick={() => onNavigate('upload')} aria-current={active === 'upload' ? 'page' : undefined}>
        <span>Upload Project</span>
        <b><Upload size={20}/></b>
      </button>

      <div className="side-rule" />

      <nav aria-label="Dashboard navigation">
        {navigationItems.filter(item => !isGuest || !['bookmarks', 'history'].includes(item.id)).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={active === id ? 'active' : ''}
            onClick={() => onNavigate(id)}
          >
            <Icon size={22}/>
            {label}
          </button>
        ))}
      </nav>

      <div className="side-bottom">
        <button
          className={active === 'settings' ? 'active' : ''}
          aria-current={active === 'settings' ? 'page' : undefined}
          onClick={() => onNavigate('settings')}
        >
          <Settings size={23}/>
          Settings
        </button>
        <div className="side-rule" />
        <button onClick={() => navigate('/login')}>
          <LogOut size={23}/>
          Log Out
        </button>
      </div>
    </aside>
  );
}
