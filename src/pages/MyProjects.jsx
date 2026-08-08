import DashboardSidebar from "../components/DashboardSidebar";
import "./Settings.css";

function MyProjects() {
  return (
    <main className="settings-layout" id="projects">
      <DashboardSidebar activePage="projects" />
      <section
        className="settings-shell workspace-shell"
        aria-labelledby="projects-title"
      >
        <header className="settings-header">
          <h1 id="projects-title">My Projects</h1>
        </header>
      </section>
    </main>
  );
}

export default MyProjects;
