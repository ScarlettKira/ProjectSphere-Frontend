import { useState } from 'react';
import { ArrowLeft, CircleHelp, FilePenLine, KeyRound, UserRound } from 'lucide-react';
import ChangePasswordModal from './ChangePasswordModal.jsx';
import FeedbackModal from './FeedbackModal.jsx';
import HelpCenterModal from './HelpCenterModal.jsx';
import ProfileVisibilityModal from './ProfileVisibilityModal.jsx';
import SharingPermissionModal from './SharingPermissionModal.jsx';
import '../pages/Settings.css';

const settingOptions = [
  { id: 'password', title: 'Password and Privacy', description: 'Check and edit your password', icon: KeyRound },
  { id: 'account', title: 'Account Management', description: 'Customize your own account', icon: UserRound },
  { id: 'feedback', title: 'Feedback', description: 'Leave feedbacks or suggestions here', icon: FilePenLine },
  { id: 'help', title: 'Help Center', description: 'Ask any issues or problems about our app', icon: CircleHelp },
];

export default function SettingsView({ onNavigate }) {
  const [modal, setModal] = useState(null);
  const [section, setSection] = useState('settings');

  if (section === 'privacy') return <section className="dashboard-settings password-privacy-settings" aria-labelledby="settings-title">
    <header className="dashboard-settings-header password-privacy-header">
      <button type="button" className="password-privacy-back" onClick={() => { setModal(null); setSection('settings'); }} aria-label="Back to Settings"><ArrowLeft/></button>
      <h1 id="settings-title">Settings</h1><p>Password and Privacy</p>
    </header>
    <div className="password-privacy-list">
      <button type="button" className="password-privacy-card" onClick={() => setModal('password')}><span><strong>Change Password</strong><small>Edit and create your own password</small></span></button>
      <button type="button" className="password-privacy-card" onClick={() => setModal('visibility')}><span><strong>Profile Visibility</strong><small>Make your own privacy to make your profile visible or invisible for other users</small></span></button>
      <button type="button" className="password-privacy-card" onClick={() => setModal('sharing')}><span><strong>Projects Sharing Permission</strong><small>Rules for other users to share your projects</small></span></button>
    </div>
    {modal === 'password' && <ChangePasswordModal onClose={() => setModal(null)}/>}
    {modal === 'visibility' && <ProfileVisibilityModal onClose={() => setModal(null)}/>}
    {modal === 'sharing' && <SharingPermissionModal onClose={() => setModal(null)}/>}
  </section>;

  return <section className="dashboard-settings" aria-labelledby="settings-title">
    <header className="dashboard-settings-header"><h1 id="settings-title">Settings</h1><p>Settings and options for you own desires</p></header>
    <div className="dashboard-settings-list">
      {settingOptions.map(option => { const Icon = option.icon; return <button className="dashboard-setting-card" key={option.id} onClick={() => {
        if (option.id === 'password') setSection('privacy');
        if (option.id === 'account') onNavigate('profile');
        if (option.id === 'feedback') setModal('feedback');
        if (option.id === 'help') setModal('help');
      }}><Icon/><span><strong>{option.title}</strong><small>{option.description}</small></span></button>; })}
    </div>
    {modal === 'password' && <ChangePasswordModal onClose={() => setModal(null)}/>}
    {modal === 'visibility' && <ProfileVisibilityModal onClose={() => setModal(null)}/>}
    {modal === 'feedback' && <FeedbackModal onClose={() => setModal(null)}/>}
    {modal === 'help' && <HelpCenterModal onClose={() => setModal(null)}/>}
  </section>;
}
