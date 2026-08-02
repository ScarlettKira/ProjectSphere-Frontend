import logo from "../assets/logo.png";

const navigation = [
  { label: "Dashboard", page: "dashboard", icon: "dashboard" },
  { label: "Projects", page: "projects", icon: "projects" },
  { label: "Bookmarks", page: "bookmarks", icon: "bookmark" },
  { label: "History", page: "history", icon: "history" },
];

function DashboardSidebar({ activePage = "settings" }) {
  return (
    <aside className="dashboard-sidebar">
      <a className="sidebar-brand" href="#settings" aria-label="Project Sphere settings">
        <img src={logo} alt="" />
        <span>
          <small>PROJECT</small>
          <strong>SPHERE</strong>
        </span>
      </a>

      <div className="sidebar-panel">
        <a
          className={`upload-project-button ${activePage === "upload-project" ? "upload-project-button-active" : ""}`}
          href="#upload-project"
        >
          <span>Upload Project</span>
          <b aria-hidden="true"><UploadIcon /></b>
        </a>

        <nav className="sidebar-navigation" aria-label="Dashboard navigation">
          {navigation.map((item) => (
            <a
              href={`#${item.page}`}
              key={item.label}
              className={`sidebar-link ${activePage === item.page ? "sidebar-link-active" : ""}`}
              aria-current={activePage === item.page ? "page" : undefined}
            >
              <SidebarIcon name={item.icon} />
              {item.label}
            </a>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <a
            href="#settings"
            className={`sidebar-link ${activePage === "settings" ? "sidebar-link-active" : ""}`}
            aria-current={activePage === "settings" ? "page" : undefined}
          >
            <SidebarIcon name="settings" />
            Settings
          </a>
          <div className="sidebar-divider" />
          <button type="button" className="sidebar-link logout-button">
            <LogoutIcon />
            Log Out
          </button>
        </div>
      </div>
    </aside>
  );
}

function SidebarIcon({ name }) {
  const icons = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    projects: <><rect x="3" y="3" width="18" height="18" rx="1.5" /><path d="M9 8h7M9 12h7M9 16h4" /></>,
    bookmark: <path d="M6 3h12v18l-6-3.5L6 21V3Z" />,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5M12 7v5l3 2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" /></>,
  };

  return (
    <svg className={`sidebar-icon sidebar-svg-icon ${name === "dashboard" ? "dashboard-icon" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg className="upload-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15V4M8.5 7.5 12 4l3.5 3.5M5 17v3h14v-3" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="sidebar-icon sidebar-svg-icon logout-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 3H5v18h9" />
      <path d="M13 12h8M18 8l4 4-4 4" />
    </svg>
  );
}

export default DashboardSidebar;
