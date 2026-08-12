import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Clock3,
  Folder,
  Heart,
  Search,
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar.jsx";
import ProjectsView from "../components/ProjectsView.jsx";
import BookmarksView from "../components/BookmarksView.jsx";
import SettingsView from "../components/SettingsView.jsx";
import HistoryView from "../components/HistoryView.jsx";
import ProjectDetailView from "../components/ProjectDetailView.jsx";
import UploadProjectView from "../components/UploadProjectView.jsx";
import { getProject, listProjects } from "../api/projects.js";
import { API_BASE_URL } from "../api/client.js";
import logo from "../assets/logo.png";
import "../dashboard.css";
import "../dashboard-special-pages.css";



const resolveBackendAsset = (path) => {
  if (!path) return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23eef5fb'/%3E%3Ctext x='400' y='230' text-anchor='middle' font-family='sans-serif' font-size='30' fill='%2372879a'%3ENo thumbnail%3C/text%3E%3C/svg%3E";
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${API_BASE_URL}/${String(path).replace(/^\//, "")}`;
};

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
});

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

    return JSON.parse(savedUser);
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
    user?.department ||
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

function Topbar({ search, setSearch, user }) {
  const displayName = getDisplayName(user);
  const subtitle = getUserSubtitle(user);
  const initials = getInitials(user);

  return (
    <header className="dash-topbar">
      <div className="dash-brand">
        <img src={logo} alt="Project Sphere" />
        <div>
          <small>PROJECT</small>
          <strong>SPHERE</strong>
        </div>
      </div>
      <label className="dash-search">
        <Search size={20} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search for Projects, Users, or Tags..."
        />
      </label>
      <div className="dash-user">
        <button className="bell" aria-label="Notifications">
          <Bell size={20} />
          <i />
        </button>
        <span className="vline" />
        <b className="avatar">{initials}</b>
        <div>
          <strong>{displayName}</strong>
          <small>{subtitle}</small>
        </div>
        <ChevronDown size={18} />
      </div>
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

function Card({ project, onLike, onBookmark, onOpen }) {
  return (
    <article className="dash-card clickable-card" role="button" tabIndex="0" onClick={() => onOpen(project.id)} onKeyDown={event => { if (event.key === "Enter") onOpen(project.id); }}>
      <div className="card-img">
        <img src={project.image} alt={project.title} />
        <button
          aria-label="Toggle bookmark"
          onClick={(event) => { event.stopPropagation(); onBookmark(project.id); }}
        >
          {project.bookmarked ? <BookmarkCheck /> : <Bookmark />}
        </button>
      </div>
      <div className="card-body">
        <div className="tags">
          {(project.tags ?? []).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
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

function DashboardOverview({ projects, search, onLike, onBookmark, onOpen, user }) {
  const displayName = getDisplayName(user);

  return (
    <>
      <section className="welcome">
        <h1>
          Welcome back, <span>{displayName}!</span>
        </h1>
        <p>Here is an overview of your academic journey and project impact.</p>
      </section>
      <section className="stats">
        <Stat
          kind="projects"
          badge="+2 this month"
          label="Total Projects"
          value={String(projects.length)}
        />
        <Stat
          kind="likes"
          badge="+450 this week"
          label="Total Likes"
          value={String(projects.reduce((total, project) => total + Number(project.favorite_count || 0), 0))}
        />
        <Stat
          kind="weekly"
          badge="↗ 7 Projects"
          label="The Projects of the Week"
          value="Explore"
        />
      </section>
      <section className="dash-section">
        <div className="section-head">
          <h2>Trending Projects</h2>
          <button>
            View all <span>→</span>
          </button>
        </div>
        <div className="cards">
          {projects.map((project) => (
            <Card
              key={project.id}
              project={project}
              onLike={onLike}
              onBookmark={onBookmark}
              onOpen={onOpen}
            />
          ))}
        </div>
        {!projects.length && (
          <p className="empty">No projects match “{search}”.</p>
        )}
      </section>
      <section className="dash-section recent">
        <div className="section-head">
          <h2>
            <Clock3 /> Recently Uploaded Projects
          </h2>
          <button>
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
        {projects.slice(0, 5).map((item) => {
          return (
            <article className="recent-row recent-row-clickable" role="button" tabIndex="0" onClick={() => onOpen(item.id)} onKeyDown={event => { if (event.key === "Enter") onOpen(item.id); }} key={item.id}>
              <div className="recent-icon">
                <img src={item.image} alt="" />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <div className="chips">
                <span>{item.tags?.[0] || 'Other'}</span>
              </div>
              <div className="people">
                <b>{item.initials}</b>
              </div>
              <time>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</time>
              <span />
            </article>
          );
        })}
      </section>
    </>
  );
}

export default function Dashboard() {
  const [active, setActive] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("All");
  const [bookmarkQuery, setBookmarkQuery] = useState("");

  // Get logged-in backend user
  const [user] = useState(() => getLoggedInUser());

  const [projects, setProjects] = useState([]);
  const [projectsError, setProjectsError] = useState("");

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
  const toggle = (id, key) => {
    setProjects((items) =>
      items.map((project) =>
        project.id === id
          ? {
              ...project,
              [key]: !project[key],
            }
          : project,
      ),
    );
  };

  const onLike = (id) => {
    toggle(id, "liked");
  };

  const onBookmark = (id) => {
    toggle(id, "bookmarked");
  };

  // Save bookmarks locally
  useEffect(() => {
    const bookmarkedIds = projects
      .filter((project) => project.bookmarked)
      .map((project) => project.id);

    localStorage.setItem(
      "project-sphere-bookmarks",
      JSON.stringify(bookmarkedIds),
    );
  }, [projects]);

  // Navigation
  const navigate = (page) => {
    setSelectedProjectId(null);
    setActive(page);
  };

  // =========================
  // PAGE CONTENT
  // =========================

  let content = (
    <DashboardOverview
      projects={shown}
      search={search}
      onLike={onLike}
      onBookmark={onBookmark}
      onOpen={setSelectedProjectId}
      user={user}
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
        onOpen={setSelectedProjectId}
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
        onOpen={setSelectedProjectId}
        onBrowseProjects={() => setActive("projects")}
        query={bookmarkQuery}
        setQuery={setBookmarkQuery}
      />
    );
  }

  // Settings
  if (active === "settings") {
    content = <SettingsView user={user} />;
  }

  // History
  if (active === "history") {
    content = (
      <HistoryView
        projects={projects}
        filter={historyFilter}
        setFilter={setHistoryFilter}
        onOpen={setSelectedProjectId}
      />
    );
  }

  // Upload project
  if (active === "upload") {
    content = (
      <UploadProjectView
        onCancel={() => setActive("dashboard")}
        onUpload={async (projectData) => {
          console.log("Sending project to PHP backend...");

          try {
            const response = await fetch(
              "http://localhost/project_sphere_backend/projects/create.php",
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

              alert(data.message || "Project could not be uploaded.");

              return;
            }

            console.log("Project saved to database:", data);

            alert("Project uploaded successfully!");

            const result = await listProjects({ limit: 50 });
            setProjects((result.projects || []).map(normalizeProject));

            setActive("projects");
          } catch (error) {
            console.error("Upload error:", error);
            alert("Cannot connect to backend.");
          }
        }}
      />
    );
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
    active === "settings"
      ? "settings-mode"
      : active === "upload"
        ? "upload-mode"
        : active === "history"
          ? "history-mode"
          : active === "bookmarks"
            ? "bookmarks-mode"
            : selectedProjectId
              ? "detail-mode"
              : "";

  // =========================
  // RETURN
  // =========================

  return (
    <div className={`dash-page ${specialMode}`}>
      <Topbar search={search} setSearch={setSearch} user={user} />

      <div className="dash-layout">
        <DashboardSidebar active={active} onNavigate={navigate} user={user} />

        <main className="dash-main">{content}</main>
      </div>
    </div>
  );
}
