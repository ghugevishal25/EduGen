import { useState } from 'react';

function SettingsPage({ goToHome, currentUser }) {
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: true,
    darkMode: false,
    language: 'English'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState('');

  const handleSettingToggle = (setting) => {
    setSettings({...settings, [setting]: !settings[setting]});
    setMessage('✅ Settings updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage('❌ Passwords do not match!');
      return;
    }
    // In real app, send to backend
    setMessage('✅ Password changed successfully!');
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="content-page animate-fade-in">
      <button className="back-btn" onClick={goToHome}>
        ← Back to Home
      </button>

      <div className="page-header">
        <div className="page-icon">⚙️</div>
        <h1>Settings</h1>
        <p className="page-subtitle">Manage your account preferences</p>
      </div>

      <div className="content-section">
        <div className="settings-container">
          {/* Account Settings */}
          <div className="settings-card">
            <h2>Account Settings</h2>
            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <div className="setting-icon">🔔</div>
                  <div>
                    <h3>Notifications</h3>
                    <p>Receive notifications about quiz activity</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.notifications}
                    onChange={() => handleSettingToggle('notifications')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <div className="setting-icon">📧</div>
                  <div>
                    <h3>Email Updates</h3>
                    <p>Receive updates and newsletters via email</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.emailUpdates}
                    onChange={() => handleSettingToggle('emailUpdates')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <div className="setting-icon">🌙</div>
                  <div>
                    <h3>Dark Mode</h3>
                    <p>Enable dark theme (Coming Soon)</p>
                  </div>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={settings.darkMode}
                    onChange={() => handleSettingToggle('darkMode')}
                    disabled
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="settings-card">
            <h2>Change Password</h2>
            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <input
                  id="currentPassword"
                  type="password"
                  className="form-input"
                  placeholder="Enter current password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  className="form-input"
                  placeholder="Enter new password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="form-input"
                  placeholder="Confirm new password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="submit-btn practice-btn">
                Update Password
                <span className="btn-arrow">→</span>
              </button>
            </form>
          </div>

          {/* Account Actions */}
          <div className="settings-card danger-zone">
            <h2>Danger Zone</h2>
            <div className="danger-actions">
              <div className="danger-item">
                <div>
                  <h3>Delete Account</h3>
                  <p>Permanently delete your account and all data</p>
                </div>
                <button className="danger-btn">Delete Account</button>
              </div>
            </div>
          </div>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : 'error'} animate-slide-down`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
