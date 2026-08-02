import DashboardSidebar from "../components/DashboardSidebar";
import "./Settings.css";

function Dashboard() {
  return (
    <main className="settings-layout" id="dashboard">
      <DashboardSidebar activePage="dashboard" />
      <section
        className="settings-shell workspace-shell"
        aria-labelledby="dashboard-title"
      >
        <header className="settings-header">
          <h1 id="dashboard-title">Dashboard</h1>
        </header>
      </section>
    </main>
  );
}

export default Dashboard;
