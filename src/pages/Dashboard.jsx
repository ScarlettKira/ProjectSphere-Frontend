import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock3,
  Folder,
  Heart,
  LockKeyhole,
  MoreVertical,
  Search,
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar.jsx";
import ProjectsView from "../components/ProjectsView.jsx";
import BookmarksView from "../components/BookmarksView.jsx";
import SettingsView from "../components/SettingsView.jsx";
import HistoryView from "../components/HistoryView.jsx";
import ProjectDetailView from "../components/ProjectDetailView.jsx";
import UploadProjectView from "../components/UploadProjectView.jsx";
import ProfileView, { ProjectManagementModal } from "../components/ProfileView.jsx";
import { deleteProject, getProject, listProjects, updateProject } from "../api/projects.js";
import { toggleBookmark } from "../api/bookmarks.js";
import { toggleFavorite } from "../api/favorites.js";
import { addCollaborator, removeCollaborator } from "../api/collaborators.js";
import { getCurrentUser, updateProfile } from "../api/auth.js";
import { listNotifications, markNotificationsRead } from "../api/notifications.js";
import { getDashboard } from "../api/dashboard.js";
import { API_BASE_URL } from "../api/client.js";
import logo from "../assets/logo.png";
import "../dashboard.css";
import "../dashboard-special-pages.css";



const resolveBackendAsset = (path) => {
  if (!path) return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23eef5fb'/%3E%3Ctext x='400' y='230' text-anchor='middle' font-family='sans-serif' font-size='30' fill='%2372879a'%3ENo thumbnail%3C/text%3E%3C/svg%3E";
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${API_BASE_URL}/${String(path).replace(/^\//, "")}`;
};

function getCurrentSemesterForBatch(year) {
  const numericYear = Number(year);
  if (!numericYear) return null;
  if (CURRENT_SEMESTER_BY_BATCH[numericYear]) return CURRENT_SEMESTER_BY_BATCH[numericYear];

  // A batch normally advances by two semesters per academic year. Keep the
  // result within the supported ten-semester programme for older/new batches.
  return Math.min(10, Math.max(1, (new Date().getFullYear() - numericYear) * 2));
}

const normalizeProject = (project) => ({
  ...project,
  id: Number(project.project_id),
  author: project.username,
  initials: (project.username || "Project Owner").slice(0, 2).toUpperCase(),
  image: resolveBackendAsset(project.image),
  gallery: (project.gallery_images || []).map(resolveBackendAsset),
  tags: [project.category_name, ...(project.technologies_used || "").split(",")]
    .map(value => value?.trim())
    .filter(Boolean),
  liked: Boolean(project.is_favorited),
  bookmarked: Boolean(project.is_bookmarked),
  createdAt: project.created_at,
  batchLabel: (() => {
    const source = [project.batch_year, project.roll_number, project.email, project.username].filter(Boolean).join(' ');
    const year = source.match(/\b(20\d{2})\b/)?.[1];
    return year ? `B-${year}` : '';
  })(),
  batchLabels: [...new Set([
    Number(project.batch_year),
    ...(project.collaborator_batches || project.collaborators || []).map(member =>
      Number(`${member.batch || ''} ${member.email || ''}`.match(/\b(20\d{2})\b/)?.[1])
    ),
  ].filter(Boolean))].sort((a, b) => a - b).map(year => `B-${year}`),
  batchSemesters: [
    ...(project.batch_year && project.semester
      ? [{ year: Number(project.batch_year), semester: Number(project.semester), role: 'owner' }]
      : []),
    ...(project.collaborator_batches || project.collaborators || []).flatMap(member => {
      const year = Number(`${member.batch || ''} ${member.email || ''}`.match(/\b(20\d{2})\b/)?.[1]);
      const semester = getCurrentSemesterForBatch(year);
      return year && semester ? [{ year, semester, role: 'collaborator' }] : [];
    }),
  ].filter((entry, index, entries) => entries.findIndex(candidate =>
    candidate.year === entry.year && candidate.semester === entry.semester
  ) === index),
});

const HISTORY_TTL = 24 * 60 * 60 * 1000;

const CURRENT_SEMESTER_BY_BATCH = {
  2021: 9,
  2022: 8,
  2023: 6,
  2024: 4,
  2025: 2,
};

function getHistoryStorageKey(user) {
  return `projectSphereHistory:${user?.user_id || user?.username || "guest"}`;
}

function readProjectHistory(user) {
  try {
    const now = Date.now();
    const entries = JSON.parse(localStorage.getItem(getHistoryStorageKey(user)) || "[]");
    return Array.isArray(entries)
      ? entries.filter(entry => Number(entry.projectId) > 0 && now - Number(entry.viewedAt) < HISTORY_TTL)
      : [];
  } catch (error) {
    console.error("Unable to read project history:", error);
    return [];
  }
}

function getLoggedInUser() {
  try {
    const savedUser = localStorage.getItem("projectSphereUser");

    if (!savedUser) {
      return {
        username: "Guest",
        name: "Guest User",
        role: "guest",
      };
    }

    const user = JSON.parse(savedUser);

    if (typeof user.avatar === "string" && user.avatar.startsWith("blob:")) {
      delete user.avatar;
      localStorage.setItem("projectSphereUser", JSON.stringify(user));
    }

    return user;
  } catch (error) {
    console.error("Unable to read logged-in user:", error);

    return {
      username: "Guest",
      name: "Guest User",
      role: "guest",
    };
  }
}

function getDisplayName(user) {
  return (
    user?.full_name ||
    user?.fullname ||
    user?.name ||
    user?.username ||
    user?.email ||
    "Guest User"
  );
}

function getUserSubtitle(user) {
  return (
    user?.major ||
    user?.course ||
    user?.program ||
    user?.role ||
    "Student"
  );
}

function getInitials(user) {
  const displayName = getDisplayName(user).trim();

  if (!displayName) {
    return "GU";
  }

  const parts = displayName.split(/\s+/).filter(Boolean);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Topbar({ search, setSearch, user, onHome, onProfile, active, bookmarkQuery, setBookmarkQuery, historyFilter, setHistoryFilter, historyCategories, notifications, unreadCount, onToggleNotifications, notificationsOpen, onOpenNotification }) {
  const displayName = getDisplayName(user);
  const subtitle = getUserSubtitle(user);
  const initials = getInitials(user);
  const avatar = user?.avatar || (user?.profile_image ? resolveBackendAsset(user.profile_image) : '');

  return (
    <header className="dash-topbar">
      <button type="button" className="dash-brand" onClick={onHome} aria-label="Go to dashboard">
        <img src={logo} alt="Project Sphere" />
        <div>
          <small>PROJECT</small>
          <strong>SPHERE</strong>
        </div>
      </button>
      {active === "history" ? <div className="history-topbar-center"><h1>History</h1><div className="history-filters">{['All', ...historyCategories].map(category => <button key={category} className={historyFilter === category ? 'active' : ''} onClick={() => setHistoryFilter(category)}>{category}</button>)}</div></div> : active === "bookmarks" ? <div className="bookmarks-topbar-heading"><h1>My Bookmarks</h1><p>Here is the collection of cosmic innovations &amp; academic breakthroughs...</p></div> : <label className="dash-search">
        <Search size={20} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search for Projects, Users, or Tags..."
        />
      </label>}
      <div className={active === "bookmarks" ? "bookmarks-topbar-actions" : ""}><div className="dash-user">
        <div className="notification-center">
        <button className="bell" aria-label={`${unreadCount} unread notifications`} aria-expanded={notificationsOpen} onClick={onToggleNotifications}>
          <Bell size={20} />
          {unreadCount > 0 && <b className="notification-count">{unreadCount > 99 ? '99+' : unreadCount}</b>}
        </button>
        {notificationsOpen && <section className="notification-menu" aria-label="Notifications">
          <header><strong>Notifications</strong><span>{unreadCount ? `${unreadCount} new` : 'All caught up'}</span></header>
          <div>{notifications.length ? notifications.map(notification => <button type="button" className={Number(notification.is_read) ? '' : 'unread'} key={notification.notification_id} onClick={() => onOpenNotification(notification)}><Heart fill="currentColor"/><span><strong>{notification.actor_name}</strong> liked <b>{notification.project_title}</b><small>{new Date(notification.created_at.replace(' ', 'T')).toLocaleString()}</small></span></button>) : <p>No notifications yet.</p>}</div>
        </section>}
        </div>
        <span className="vline" />
        <button type="button" className="dash-profile-trigger" onClick={onProfile}>
        <b className="avatar">{avatar ? <img src={avatar} alt=""/> : initials}</b><span>
          <strong>{displayName}</strong>
          <small>{subtitle}</small>
        </span><ChevronDown size={18} /></button>
      </div>{active === "bookmarks" && <label className="bookmarks-topbar-search"><Search/><input value={bookmarkQuery} onChange={event => setBookmarkQuery(event.target.value)} placeholder="Search saved projects..." aria-label="Search saved projects"/></label>}</div>
    </header>
  );
}

function Stat({ kind, badge, label, value }) {
  return (
    <article className={`stat ${kind}`}>
      <i />
      <div className="stat-top">
        <b>
          {kind === "likes" ? (
            <Heart fill="currentColor" />
          ) : (
            <Folder fill="currentColor" />
          )}
        </b>
        <span>{badge}</span>
      </div>
      <small>{label}</small>
      {kind === "weekly" ? <button>{value}</button> : <strong>{value}</strong>}
    </article>
  );
}

function Card({ project, onLike, onBookmark, onOpen, isGuest = false }) {
  return (
    <article className="dash-card clickable-card" role="button" tabIndex="0" onClick={() => onOpen(project.id)} onKeyDown={event => { if (event.key === "Enter") onOpen(project.id); }}>
      <div className="card-img">
        <img src={project.image} alt={project.title} />
        <button
          className={project.bookmarked ? "bookmarked" : ""}
          aria-label={isGuest ? "Log in to bookmark projects" : "Toggle bookmark"}
          disabled={isGuest}
          title={isGuest ? "Log in to bookmark projects" : undefined}
          onClick={(event) => { event.stopPropagation(); onBookmark(project.id); }}
        >
          {project.bookmarked ? <BookmarkCheck fill="currentColor" /> : <Bookmark />}
        </button>
      </div>
      <div className="card-body">
        <div className="tags">
          <span>{project.tags?.[0] || "Other"}</span>
          {(project.batchLabels?.length ? project.batchLabels : [project.batchLabel].filter(Boolean)).map(label => <span className="batch-tag" key={label}>{label}</span>)}
        </div>
        <h3>{project.title}</h3>
        <p>{project.tagline || project.description}</p>
        <footer>
          <b>{project.initials}</b>
          <strong>{project.author}</strong>
          <button aria-label="Toggle like" onClick={(event) => { event.stopPropagation(); onLike(project.id); }}>
            <Heart fill={project.liked ? "currentColor" : "none"} />
          </button>
        </footer>
      </div>
    </article>
  );
}

function ProjectCollectionModal({ title, projects, onLike, onBookmark, onOpen, onClose, isGuest }) {
  useEffect(() => {
    const closeOnEscape = event => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="project-collection-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="project-collection-modal" role="dialog" aria-modal="true" aria-labelledby="project-collection-title" onMouseDown={event => event.stopPropagation()}>
        <button className="project-collection-close" type="button" onClick={onClose} aria-label="Close project list">×</button>
        <header><h2 id="project-collection-title">{title}</h2></header>
        <div className="project-collection-content">
          {projects.length ? <div className="cards">{projects.map(project => <Card key={project.id} project={project} onLike={onLike} onBookmark={onBookmark} onOpen={id => { onClose(); onOpen(id); }} isGuest={isGuest}/>)}</div> : <p className="empty">No projects available.</p>}
        </div>
      </section>
    </div>
  );
}

function DashboardOverview({ projects, allProjects, summary, search, onLike, onBookmark, onOpen, onUpdateProject, onDeleteProject, user, isGuest }) {
  const [projectModal, setProjectModal] = useState(null);
  const [actionMenuProjectId, setActionMenuProjectId] = useState(null);
  const [managedProject, setManagedProject] = useState(null);
  const displayName = getDisplayName(user);
  const totalLikes = Number(summary.total_likes || 0);
  const allTrendingProjects = [...projects].sort((a, b) => Number(b.favorite_count || 0) - Number(a.favorite_count || 0));
  const trendingProjects = allTrendingProjects;
  const allLastSemesterProjects = projects.filter(project => {
    const currentSemester = CURRENT_SEMESTER_BY_BATCH[Number(project.batch_year)];
    return currentSemester > 1 && Number(project.semester) === currentSemester - 1;
  });
  const lastSemesterProjects = allLastSemesterProjects;
  const recentlyUploadedProjects = projects.filter(project =>
    Number(project.user_id) === Number(user.user_id),
  );
  const projectsThisMonth = Number(summary.projects_this_month || 0);
  const likesThisWeek = Number(summary.likes_this_week || 0);
  return (
    <>
      <section className="welcome">
        <h1>
          Welcome back, <span>{displayName}!</span>
        </h1>
        <p>Here is an overview of your academic journey and project impact.</p>
      </section>
      <section className={`stats ${isGuest ? 'guest-stats' : ''}`}>
        <Stat
          kind="projects"
          badge={`+${projectsThisMonth} this month`}
          label="Total Projects"
          value={String(summary.total_projects ?? allProjects.length)}
        />
        {!isGuest && <Stat
          kind="likes"
          badge={`+${likesThisWeek} this week`}
          label="Total Likes"
          value={String(totalLikes)}
        />}
        {!isGuest && <Stat
          kind="weekly"
          badge={`↗ ${trendingProjects.length} Projects`}
          label="The Projects of the Week"
          value="Explore"
        />}
      </section>
      <section className="dash-section dashboard-trending">
        <div className="section-head">
          <h2>Trending Projects</h2>
          <button type="button" onClick={() => setProjectModal("trending")}>
            View all <span>→</span>
          </button>
        </div>
        <div className="cards">
          {trendingProjects.map((project) => (
            <Card
              key={project.id}
              project={project}
              onLike={onLike}
              onBookmark={onBookmark}
              onOpen={onOpen}
              isGuest={isGuest}
            />
          ))}
        </div>
        {!projects.length && (
          <p className="empty">No projects match “{search}”.</p>
        )}
      </section>
      <section className="dash-section dashboard-last-year" onClick={event => {
        if (event.target.closest(".section-head button")) setProjectModal("last-semester");
      }}>
        <div className="section-head"><h2>Projects from last semester</h2><button type="button">View all <span>→</span></button></div>
        <div className="cards">
          {lastSemesterProjects.map(project => <Card key={project.id} project={project} onLike={onLike} onBookmark={onBookmark} onOpen={onOpen} isGuest={isGuest}/>)}
        </div>
        {!lastSemesterProjects.length && <p className="empty">No projects from last semester.</p>}
      </section>
      {!isGuest && <section className="dash-section recent">
        <div className="section-head">
          <h2>
            <Clock3 /> Recently Uploaded Projects
          </h2>
          <button type="button" onClick={() => setProjectModal("recent")}>
            View all <span>→</span>
          </button>
        </div>
        <div className="recent-head">
          <span>Projects</span>
          <span>Category</span>
          <span>Uploaded By</span>
          <span>Date</span>
          <span>Action</span>
        </div>
        {recentlyUploadedProjects.slice(0, 5).map((item) => {
          return (
            <article className="recent-row recent-row-clickable" role="button" tabIndex="0" onClick={() => onOpen(item.id)} onKeyDown={event => { if (event.key === "Enter") onOpen(item.id); }} key={item.id}>
              <div className="recent-icon">
                <img src={item.image} alt="" />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.tagline || item.description}</p>
              </div>
              <div className="chips">
                <span>{item.tags?.[0] || 'Other'}</span>
              </div>
              <div className="people">
                <b>{item.initials}</b>
              </div>
              <time>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</time>
              <div className="recent-actions" onClick={event => event.stopPropagation()}>
                {Number(item.user_id) === Number(user.user_id) && <>
                  <button type="button" aria-label={`More options for ${item.title}`} aria-expanded={actionMenuProjectId === item.id} onClick={() => setActionMenuProjectId(current => current === item.id ? null : item.id)}><MoreVertical/></button>
                  {actionMenuProjectId === item.id && <div className="recent-action-menu" role="menu">
                    <button type="button" role="menuitem" onClick={() => { setManagedProject(item); setActionMenuProjectId(null); }}>Edit</button>
                    <button type="button" role="menuitem" className="delete" onClick={async () => {
                      if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
                      try { await onDeleteProject(item.id); setActionMenuProjectId(null); }
                      catch (error) { alert(error.message || "Unable to delete project."); }
                    }}>Delete</button>
                  </div>}
                </>}
              </div>
            </article>
          );
        })}
        {!recentlyUploadedProjects.length && <p className="empty">You have not uploaded any projects yet.</p>}
      </section>}
      {projectModal && <ProjectCollectionModal
        title={projectModal === "trending" ? "Trending Projects" : projectModal === "recent" ? "Recently Uploaded Projects" : "Projects from last semester"}
        projects={projectModal === "trending" ? allTrendingProjects : projectModal === "recent" ? recentlyUploadedProjects : allLastSemesterProjects}
        onLike={onLike}
        onBookmark={onBookmark}
        onOpen={onOpen}
        onClose={() => setProjectModal(null)}
        isGuest={isGuest}
      />}
      {managedProject && <ProjectManagementModal project={managedProject} onClose={() => setManagedProject(null)} onUpdateProject={onUpdateProject} onDeleteProject={onDeleteProject}/>}
    </>
  );
}

export default function Dashboard() {
  const [active, setActive] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("All");
  const [bookmarkQuery, setBookmarkQuery] = useState("");

  // Get logged-in backend user
  const [user, setUser] = useState(() => getLoggedInUser());
  const isGuest = !user?.user_id || user?.role === "guest";
  const [projectHistory, setProjectHistory] = useState(() => readProjectHistory(getLoggedInUser()));
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationAlert, setNotificationAlert] = useState("");
  const lastNotificationId = useRef(null);

  useEffect(() => {
    if (!user?.user_id) return undefined;
    let cancelled = false;
    getCurrentUser()
      .then(currentUser => {
        if (cancelled || !currentUser) return;
        const updatedUser = { ...user, ...currentUser };
        setUser(updatedUser);
        localStorage.setItem("projectSphereUser", JSON.stringify(updatedUser));
      })
      .catch(error => console.error('Unable to refresh current user:', error));
    return () => { cancelled = true; };
  }, [user?.user_id]);

  useEffect(() => {
    if (!user?.user_id) return undefined;
    let cancelled = false;
    lastNotificationId.current = null;
    const refresh = async () => {
      try {
        const result = await listNotifications();
        if (cancelled) return;
        const nextUnread = Number(result.unread_count || 0);
        const newest = result.notifications?.[0];
        const newestId = Number(newest?.notification_id || 0);
        if (lastNotificationId.current !== null && newestId > lastNotificationId.current) {
          setNotificationAlert(newest ? `${newest.actor_name} liked ${newest.project_title}` : 'You have a new notification.');
          refreshDashboardSummary();
        }
        lastNotificationId.current = Math.max(lastNotificationId.current || 0, newestId);
        setNotifications(result.notifications || []);
        setUnreadCount(nextUnread);
      } catch (error) {
        console.error('Unable to load notifications:', error);
      }
    };
    refresh();
    const interval = window.setInterval(refresh, 15000);
    return () => { cancelled = true; window.clearInterval(interval); };
  }, [user?.user_id]);

  useEffect(() => {
    if (!notificationAlert) return undefined;
    const timer = window.setTimeout(() => setNotificationAlert(""), 5000);
    return () => window.clearTimeout(timer);
  }, [notificationAlert]);

  useEffect(() => {
    const current = readProjectHistory(user);
    setProjectHistory(current);
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(current));
  }, [user]);

  useEffect(() => {
    if (!projectHistory.length) return undefined;
    const nextExpiry = Math.min(...projectHistory.map(entry => Number(entry.viewedAt) + HISTORY_TTL));
    const timer = window.setTimeout(() => {
      const current = readProjectHistory(user);
      setProjectHistory(current);
      localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(current));
    }, Math.max(0, nextExpiry - Date.now()) + 50);
    return () => window.clearTimeout(timer);
  }, [projectHistory, user]);

  const [projects, setProjects] = useState([]);
  const [projectsError, setProjectsError] = useState("");
  const [dashboardSummary, setDashboardSummary] = useState({});

  const refreshDashboardSummary = async () => {
    if (!user?.user_id) return;
    try {
      const result = await getDashboard();
      setDashboardSummary(result.summary || {});
    } catch (error) {
      console.error('Unable to load dashboard summary:', error);
    }
  };

  useEffect(() => {
    refreshDashboardSummary();
  }, [user?.user_id]);

  useEffect(() => {
    let cancelled = false;
    listProjects({ limit: 50 })
      .then(result => {
        if (!cancelled) setProjects((result.projects || []).map(normalizeProject));
      })
      .catch(error => {
        if (!cancelled) setProjectsError(error.message || "Unable to load projects.");
      });
    return () => { cancelled = true; };
  }, []);

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetailError, setProjectDetailError] = useState("");
  const [isProjectDetailLoading, setIsProjectDetailLoading] = useState(false);

  useEffect(() => {
    if (!selectedProjectId) {
      setSelectedProject(null);
      setProjectDetailError("");
      return;
    }

    let cancelled = false;
    setIsProjectDetailLoading(true);
    setProjectDetailError("");

    getProject(selectedProjectId)
      .then(project => {
        if (!cancelled) setSelectedProject(normalizeProject(project));
      })
      .catch(error => {
        if (!cancelled) {
          if (error.status === 404) {
            setProjects(items => items.filter(project => project.id !== selectedProjectId));
            setSelectedProjectId(null);
            setActive("dashboard");
            return;
          }
          setSelectedProject(null);
          setProjectDetailError(error.message || "Unable to load project details.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsProjectDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedProjectId]);

  // Search projects
  const shown = useMemo(() => {
    const query = search.toLowerCase().trim();

    return projects.filter((project) =>
      `${project.title}
       ${project.description}
       ${project.author}
       ${(project.tags ?? []).join(" ")}`
        .toLowerCase()
        .includes(query),
    );
  }, [projects, search]);

  // Like / bookmark
  const onLike = async (id) => {
    const project = projects.find(item => item.id === id);
    if (!project) return;

    const previousValue = project.liked;
    const previousCount = Number(project.favorite_count || 0);
    const updateFavoriteState = (liked, favoriteCount) => {
      const updateProject = item => item.id === id
        ? { ...item, liked, favorite_count: favoriteCount }
        : item;

      setProjects(items => items.map(updateProject));
      setSelectedProject(current => current ? updateProject(current) : current);
    };

    const optimisticCount = Math.max(0, previousCount + (previousValue ? -1 : 1));
    updateFavoriteState(!previousValue, optimisticCount);

    try {
      const result = await toggleFavorite(id);
      const liked = Boolean(result.favorited);
      const confirmedCount = Math.max(0, previousCount + (liked === previousValue ? 0 : liked ? 1 : -1));
      updateFavoriteState(liked, confirmedCount);
    } catch (error) {
      updateFavoriteState(previousValue, previousCount);
      console.error("Unable to toggle favorite:", error);
      alert(error.message || "Unable to update favorite.");
    } finally {
      await refreshDashboardSummary();
    }
  };

  const onBookmark = async (id) => {
    const project = projects.find(item => item.id === id);
    if (!project) return;

    const previousValue = project.bookmarked;
    const updateBookmarkState = bookmarked => {
      setProjects(items => items.map(item =>
        item.id === id ? { ...item, bookmarked } : item,
      ));
      setSelectedProject(current =>
        current?.id === id ? { ...current, bookmarked } : current,
      );
    };

    updateBookmarkState(!previousValue);

    try {
      const result = await toggleBookmark(id);
      updateBookmarkState(Boolean(result.bookmarked));
    } catch (error) {
      updateBookmarkState(previousValue);
      console.error("Unable to toggle bookmark:", error);
      alert(error.message || "Unable to update bookmark.");
    }
  };

  const onUpdateProject = async (id, changes) => {
    await updateProject(id, changes);
    const updatedProject = normalizeProject(await getProject(id));
    setProjects(items => items.map(project => project.id === id ? updatedProject : project));
    setSelectedProject(current => current?.id === id ? updatedProject : current);
    return updatedProject;
  };

  const onDeleteProject = async id => {
    await deleteProject(id);
    setProjects(items => items.filter(project => project.id !== id));
    if (selectedProjectId === id) {
      setSelectedProjectId(null);
      setSelectedProject(null);
    }
    await refreshDashboardSummary();
  };

  const onProfileChange = async draft => {
    const saved = await updateProfile(draft);
    const updated = {
      ...user,
      ...draft,
      ...saved,
      name: saved.full_name || saved.name || saved.username || draft.name,
      classYear: String(saved.batch ?? saved.classYear ?? draft.classYear ?? ""),
      rollNumber: saved.roll_number || saved.rollNumber || draft.rollNumber || "",
      birthday: saved.birthday || draft.birthday || "",
      avatar: saved.profile_image ? resolveBackendAsset(saved.profile_image) : draft.avatar || "",
    };
    delete updated.profileImageFile;
    setUser(updated);
    localStorage.setItem("projectSphereUser", JSON.stringify(updated));
    return updated;
  };

  // Navigation
  const navigate = (page) => {
    setSelectedProjectId(null);
    setActive(page);
  };

  const openProject = id => {
    const projectId = Number(id);
    const next = [
      { projectId, viewedAt: Date.now() },
      ...projectHistory.filter(entry => Number(entry.projectId) !== projectId),
    ];
    setProjectHistory(next);
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(next));
    setSelectedProjectId(projectId);
  };

  const removeHistoryProject = id => {
    const next = projectHistory.filter(entry => Number(entry.projectId) !== Number(id));
    setProjectHistory(next);
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(next));
  };

  const removeHistoryProjects = ids => {
    const selectedIds = new Set(ids.map(Number));
    const next = projectHistory.filter(entry => !selectedIds.has(Number(entry.projectId)));
    setProjectHistory(next);
    localStorage.setItem(getHistoryStorageKey(user), JSON.stringify(next));
  };

  const clearProjectHistory = () => {
    setProjectHistory([]);
    localStorage.removeItem(getHistoryStorageKey(user));
  };

  const toggleNotifications = async () => {
    const willOpen = !notificationsOpen;
    setNotificationsOpen(willOpen);
    if (willOpen && unreadCount) {
      try {
        await markNotificationsRead();
        setUnreadCount(0);
        setNotifications(items => items.map(item => ({ ...item, is_read: 1 })));
      } catch (error) {
        console.error('Unable to mark notifications as read:', error);
      }
    }
  };

  const openNotification = notification => {
    setNotificationsOpen(false);
    openProject(notification.project_id);
  };

  const historyProjects = projectHistory
    .map(entry => projects.find(project => project.id === Number(entry.projectId)))
    .filter(Boolean);
  const historyCategories = [...new Set(historyProjects.map(project => project.tags?.[0] || 'Other'))];

  // =========================
  // PAGE CONTENT
  // =========================

  let content = (
    <DashboardOverview
      projects={shown}
      allProjects={projects}
      summary={dashboardSummary}
      search={search}
      onLike={onLike}
      onBookmark={onBookmark}
      onOpen={openProject}
      onUpdateProject={onUpdateProject}
      onDeleteProject={onDeleteProject}
      user={user}
      isGuest={isGuest}
    />
  );

  if (projectsError) {
    content = <p className="empty">{projectsError}</p>;
  }

  // Projects
  if (active === "projects") {
    content = (
      <ProjectsView
        projects={shown}
        onLike={onLike}
        onBookmark={onBookmark}
        onOpen={openProject}
        isGuest={isGuest}
      />
    );
  }

  // Bookmarks
  if (active === "bookmarks") {
    content = (
      <BookmarksView
        projects={projects}
        onLike={onLike}
        onBookmark={onBookmark}
        onOpen={openProject}
        onBrowseProjects={() => setActive("projects")}
        query={bookmarkQuery}
        setQuery={setBookmarkQuery}
      />
    );
  }

  // Settings
  if (active === "settings") {
    content = <SettingsView user={user} onNavigate={navigate} />;
  }

  // History
  if (active === "history") {
    content = (
      <HistoryView
        history={historyProjects}
        filter={historyFilter}
        setFilter={setHistoryFilter}
        onOpen={openProject}
        onRemove={removeHistoryProject}
        onRemoveMany={removeHistoryProjects}
        onClear={clearProjectHistory}
      />
    );
  }

  if (active === "profile") {
    const profile = {
      ...user,
      name: getDisplayName(user),
      rollNumber: user.rollNumber || user.roll_number || "",
      major: user.major || "",
      classYear: user.classYear || user.class_year || user.batch || "",
      birthday: user.birthday || user.date_of_birth || "",
      address: user.address || "",
      avatar: user.avatar || (user.profile_image ? resolveBackendAsset(user.profile_image) : ""),
      bio: user.bio || "",
    };
    const ownedProjects = projects.filter(project => Number(project.user_id) === Number(user.user_id));
    content = <ProfileView projects={ownedProjects} profile={profile} onProfileChange={onProfileChange} onLike={onLike} onOpen={openProject} onUpload={() => setActive("upload")} onUpdateProject={onUpdateProject} onDeleteProject={onDeleteProject}/>;
  }

  // Upload project
  if (active === "upload") {
    content = (
      <UploadProjectView
        user={user}
        onCancel={() => setActive("dashboard")}
        onUpload={async (projectData, collaborators = []) => {
          console.log("Sending project to PHP backend...");

          try {
            const response = await fetch(
              `${API_BASE_URL}/projects/create.php`,
              {
                method: "POST",
                credentials: "include",
                body: projectData,
              },
            );

            const text = await response.text();

            console.log("STATUS:", response.status);
            console.log("BACKEND RESPONSE:", text);

            let data;

            try {
              data = JSON.parse(text);
            } catch (error) {
              console.error("Invalid JSON from backend:", text);
              alert("Backend returned invalid JSON.");
              return;
            }

            if (!response.ok || !data.success) {
              console.error("Upload failed:", data);

              const fieldError = data.errors && Object.values(data.errors)[0];
              alert(fieldError || data.message || "Project could not be uploaded.");

              return;
            }

            console.log("Project saved to database:", data);

            const projectId = Number(data.data?.project_id);
            const addedCollaborators = [];
            let collaboratorError = null;

            if (projectId && collaborators.length) {
              try {
                for (const collaborator of collaborators) {
                  const added = await addCollaborator({ projectId, ...collaborator });
                  addedCollaborators.push(added);
                }
              } catch (error) {
                collaboratorError = error;
                await Promise.allSettled(addedCollaborators.map(collaborator =>
                  removeCollaborator({ projectId, userId: collaborator.user_id }),
                ));
              }
            }

            if (collaboratorError) {
              alert(`Project uploaded, but collaborators could not be saved: ${collaboratorError.message}`);
            } else {
              alert("Project uploaded successfully!");
            }

            const result = await listProjects({ limit: 50 });
            setProjects((result.projects || []).map(normalizeProject));
            await refreshDashboardSummary();

            setActive("projects");
          } catch (error) {
            console.error("Upload error:", error);
            alert("Cannot connect to backend.");
          }
        }}
      />
    );
  }

  if (isGuest && ["upload", "bookmarks", "history"].includes(active)) {
    const feature = active === "upload" ? "upload projects" : active === "bookmarks" ? "view bookmarks" : "view history";
    content = <section className="guest-auth-required"><LockKeyhole/><h2>You have to log in first</h2><p>Log in to {feature}.</p><button type="button" onClick={() => window.location.assign('/login')}>Go to Login</button></section>;
  }

  // =========================
  // PROJECT DETAIL
  // =========================

  if (selectedProject) {
    content = (
      <ProjectDetailView
        project={selectedProject}
        onLike={onLike}
        onBookmark={onBookmark}
        onBack={() => setSelectedProjectId(null)}
      />
    );
  } else if (selectedProjectId && isProjectDetailLoading) {
    content = <p className="empty">Loading project details...</p>;
  } else if (selectedProjectId && projectDetailError) {
    content = <div className="empty"><p>{projectDetailError}</p><button type="button" onClick={() => setSelectedProjectId(null)}>Back to projects</button></div>;
  }

  // =========================
  // SPECIAL CSS MODES
  // =========================

  const specialMode =
    selectedProjectId
      ? "detail-mode"
      : active === "settings"
      ? "settings-mode"
      : active === "upload"
        ? "upload-mode"
        : active === "history"
          ? "history-mode"
          : active === "bookmarks"
            ? "bookmarks-mode"
            : active === "profile"
                ? "profile-mode"
              : "";

  // =========================
  // RETURN
  // =========================

  return (
    <div className={`dash-page ${specialMode}`}>
      <Topbar search={search} setSearch={setSearch} user={user} onHome={() => navigate("dashboard")} onProfile={() => navigate("profile")} active={selectedProjectId ? "detail" : active} bookmarkQuery={bookmarkQuery} setBookmarkQuery={setBookmarkQuery} historyFilter={historyFilter} setHistoryFilter={setHistoryFilter} historyCategories={historyCategories} notifications={notifications} unreadCount={unreadCount} notificationsOpen={notificationsOpen} onToggleNotifications={toggleNotifications} onOpenNotification={openNotification} />

      <div className="dash-layout">
        <DashboardSidebar active={active} onNavigate={navigate} user={user} />

        <main className="dash-main">{content}</main>
      </div>
      {notificationAlert && <div className="notification-alert" role="alert"><Bell/><span>{notificationAlert}</span></div>}
    </div>
  );
}
