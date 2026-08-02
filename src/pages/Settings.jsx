import { useState } from "react";
import ChangePasswordModal from "../components/ChangePasswordModal";
import DashboardSidebar from "../components/DashboardSidebar";
import ProfileVisibilityModal from "../components/ProfileVisibilityModal";
import SharingPermissionModal from "../components/SharingPermissionModal";
import SettingItem from "../components/SettingItem";
import "./Settings.css";

const settingOptions = [
  {
    title: "Change Password",
    description: "Edit and create your own password",
  },
  {
    title: "Profile Visibility",
    description: "Choose whether your profile is visible to other users",
  },
  {
    title: "Projects Sharing Permission",
    description: "Set rules for other users to share your projects",
  },
  {
    title: "Data & Analytics",
    description: "Manage your data and analytics preferences",
  },
];

function Settings() {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isVisibilityModalOpen, setIsVisibilityModalOpen] = useState(false);
  const [isSharingModalOpen, setIsSharingModalOpen] = useState(false);

  return (
    <main className="settings-layout" id="settings">
      <DashboardSidebar />

      <section className="settings-shell" aria-labelledby="settings-title">
        <header className="settings-header">
          <h1 id="settings-title">Settings</h1>
          <p>Password and Privacy</p>
        </header>

        <div className="settings-list">
          {settingOptions.map((option) => (
            <SettingItem
              key={option.title}
              {...option}
              onClick={() => {
                if (option.title === "Change Password") setIsPasswordModalOpen(true);
                if (option.title === "Profile Visibility") setIsVisibilityModalOpen(true);
                if (option.title === "Projects Sharing Permission") setIsSharingModalOpen(true);
              }}
            />
          ))}
        </div>
      </section>

      {isPasswordModalOpen && <ChangePasswordModal onClose={() => setIsPasswordModalOpen(false)} />}
      {isVisibilityModalOpen && <ProfileVisibilityModal onClose={() => setIsVisibilityModalOpen(false)} />}
      {isSharingModalOpen && <SharingPermissionModal onClose={() => setIsSharingModalOpen(false)} />}
    </main>
  );
}

export default Settings;
