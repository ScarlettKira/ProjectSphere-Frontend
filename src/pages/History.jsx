import DashboardSidebar from "../components/DashboardSidebar";
import "./Settings.css";

function History() {
  return (
    <main className="settings-layout" id="history">
      <DashboardSidebar activePage="history" />
      <section
        className="settings-shell workspace-shell"
        aria-labelledby="history-title"
      >
        <header className="settings-header">
          <h1 id="history-title">History</h1>
        </header>
      </section>
    </main>
  );
}

export default History;
