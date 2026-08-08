import DashboardSidebar from "../components/DashboardSidebar";
import UploadProjectView from "./UploadProjectView";
import "./Settings.css";

function UploadProject() {
  console.log("UPLOAD PROJECT PAGE RENDERED");

  const handleUpload = async (projectData) => {
    console.log("HANDLE UPLOAD CALLED");
    console.log("projectData:", projectData);

    try {
      const response = await fetch(
        "http://localhost/project_sphere_backend/projects/create.php",
        {
          method: "POST",
          credentials: "include",
          body: projectData,
        },
      );

      console.log("create.php status:", response.status);

      const text = await response.text();

      console.log("create.php response:", text);

      let data;

      try {
        data = JSON.parse(text);
      } catch {
        console.error("Backend did not return JSON:", text);
        alert("Backend returned invalid JSON.");
        return;
      }

      if (!response.ok) {
        console.error("Upload failed:", data);
        alert(data.message || "Project upload failed.");
        return;
      }

      console.log("Project uploaded:", data);
      alert("Project uploaded successfully!");
    } catch (error) {
      console.error("Upload error:", error);
      alert("Cannot connect to backend.");
    }
  };

  const handleCancel = () => {
    console.log("Upload cancelled");
  };

  return (
    <main className="dashboard-layout">
      <DashboardSidebar />

      <section
        className="settings-shell upload-shell"
        aria-labelledby="upload-title"
      >
        <header className="settings-header">
          <h1 id="upload-title">Upload Project</h1>
        </header>

        <UploadProjectView onCancel={handleCancel} onUpload={handleUpload} />
      </section>
    </main>
  );
}

export default UploadProject;
