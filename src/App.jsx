import { useEffect, useState } from "react";
import Bookmarks from "./pages/Bookmarks";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import MyProjects from "./pages/MyProjects";
import Settings from "./pages/Settings";
import UploadProject from "./pages/UploadProject";

function getCurrentPage() {
  const page = window.location.hash.slice(1);
  return ["settings", "upload-project", "dashboard", "projects", "bookmarks", "history"].includes(page) ? page : "settings";
}

function App() {
  const [page, setPage] = useState(getCurrentPage);

  useEffect(() => {
    const updatePage = () => setPage(getCurrentPage());
    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  if (page === "upload-project") return <UploadProject />;
  if (page === "dashboard") return <Dashboard />;
  if (page === "projects") return <MyProjects />;
  if (page === "bookmarks") return <Bookmarks />;
  if (page === "history") return <History />;
  return <Settings />;
}

export default App;
