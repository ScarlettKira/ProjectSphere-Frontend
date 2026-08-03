import DashboardSidebar from "../components/DashboardSidebar";
import "./Settings.css";

function UploadProject() {
  return (
    <main className="settings-layout" id="upload-project">
      <DashboardSidebar activePage="upload-project" />

      <section
        className="settings-shell upload-shell"
        aria-labelledby="upload-title"
      >
        <header className="settings-header">
          <h1 id="upload-title">Upload Project</h1>
        </header>
      </section>
    </main>
  );
}

export default UploadProject;
