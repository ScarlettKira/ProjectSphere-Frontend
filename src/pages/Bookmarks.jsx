import DashboardSidebar from "../components/DashboardSidebar";
import "./Settings.css";

function Bookmarks() {
  return (
    <main className="settings-layout" id="bookmarks">
      <DashboardSidebar activePage="bookmarks" />
      <section
        className="settings-shell workspace-shell"
        aria-labelledby="bookmarks-title"
      >
        <header className="settings-header">
          <h1 id="bookmarks-title">Bookmarks</h1>
        </header>
      </section>
    </main>
  );
}

export default Bookmarks;
