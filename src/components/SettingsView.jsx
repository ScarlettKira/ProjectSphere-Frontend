import { useState } from 'react';
import { CircleHelp, FilePenLine, KeyRound, UserRound } from 'lucide-react';
import ChangePasswordModal from './ChangePasswordModal.jsx';
import ProfileVisibilityModal from './ProfileVisibilityModal.jsx';
import '../pages/Settings.css';

const settingOptions = [
  { id: 'password', title: 'Password and Privacy', description: 'Check and edit your password', icon: KeyRound },
  { id: 'account', title: 'Account Management', description: 'Customize your own account', icon: UserRound },
  { id: 'feedback', title: 'Feedback', description: 'Leave feedbacks or suggestions here', icon: FilePenLine },
  { id: 'help', title: 'Help Center', description: 'Ask any issues or problems about our app', icon: CircleHelp },
];

export default function SettingsView() {
  const [modal, setModal] = useState(null);

  return <section className="dashboard-settings" aria-labelledby="settings-title">
    <header className="dashboard-settings-header"><h1 id="settings-title">Settings</h1><p>Settings and options for you own desires</p></header>
    <div className="dashboard-settings-list">
      {settingOptions.map(option => { const Icon = option.icon; return <button className="dashboard-setting-card" key={option.id} onClick={() => {
        if (option.id === 'password') setModal('password');
        if (option.id === 'account') setModal('visibility');
      }}><Icon/><span><strong>{option.title}</strong><small>{option.description}</small></span></button>; })}
    </div>
    {modal === 'password' && <ChangePasswordModal onClose={() => setModal(null)}/>}
    {modal === 'visibility' && <ProfileVisibilityModal onClose={() => setModal(null)}/>}
  </section>;
}
