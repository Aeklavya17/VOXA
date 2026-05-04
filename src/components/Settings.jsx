import React, { useState } from 'react';
import { ArrowLeft, User, Bell, Lock, Eye, Moon, HelpCircle, LogOut, ChevronRight } from 'lucide-react';
import EditProfileModal from './EditProfileModal';

function Settings({ onBack, onLogout, user, onUpdateSettings }) {
  const [notifications, setNotifications] = useState(user?.notifications ?? true);
  const [darkMode, setDarkMode] = useState(user?.darkMode ?? true);
  const [privateAccount, setPrivateAccount] = useState(user?.isPrivate ?? false);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleToggle = async (setting, value, setter) => {
    setter(value);
    setSaving(true);
    try {
      await onUpdateSettings?.({ [setting]: value });
    } catch (error) {
      // Revert on error
      setter(!value);
    }
    setSaving(false);
  };

  const settingsGroups = [
    {
      title: 'Account',
      items: [
        { icon: User, label: 'Edit profile', action: 'edit_profile' },
        { icon: Lock, label: 'Privacy', action: 'navigate' },
        { 
          icon: Bell, 
          label: 'Notifications', 
          action: 'toggle', 
          value: notifications, 
          onChange: () => handleToggle('notifications', !notifications, setNotifications)
        },
      ]
    },
    {
      title: 'Preferences',
      items: [
        { 
          icon: Moon, 
          label: 'Dark mode', 
          action: 'toggle', 
          value: darkMode, 
          onChange: () => handleToggle('darkMode', !darkMode, setDarkMode)
        },
        { 
          icon: Eye, 
          label: 'Private account', 
          action: 'toggle', 
          value: privateAccount, 
          onChange: () => handleToggle('isPrivate', !privateAccount, setPrivateAccount)
        },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help Center', action: 'navigate' },
        { icon: LogOut, label: 'Log out', action: 'logout', danger: true },
      ]
    }
  ];

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button className="back-btn" onClick={onBack} aria-label="Back">
          <ArrowLeft size={24} />
        </button>
        <h1>Settings</h1>
        <div style={{ width: 40 }} />
      </header>

      <div className="settings-content">
        {settingsGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="settings-group">
            <h2 className="settings-group-title">{group.title}</h2>
            <div className="settings-list">
              {group.items.map((item, itemIndex) => (
                <button 
                  key={itemIndex}
                  className={`settings-item ${item.danger ? 'danger' : ''}`}
                  onClick={() => {
                    if (item.action === 'toggle') {
                      item.onChange?.();
                    } else if (item.action === 'logout') {
                      onLogout?.();
                    } else if (item.action === 'edit_profile') {
                      setIsEditing(true);
                    }
                  }}
                  disabled={saving && item.action === 'toggle'}
                >
                  <div className="settings-item-left">
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </div>
                  {item.action === 'toggle' ? (
                    <div className={`toggle ${item.value ? 'active' : ''}`}>
                      <div className="toggle-thumb" />
                    </div>
                  ) : item.action === 'navigate' ? (
                    <ChevronRight size={20} />
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="settings-footer">
          <span className="settings-version">Voxa v1.0.0</span>
        </div>
      </div>

      {isEditing && (
        <EditProfileModal user={user} onClose={() => setIsEditing(false)} />
      )}
    </div>
  );
}

export default Settings;
