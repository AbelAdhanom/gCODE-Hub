import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { Save, AlertCircle, ShieldCheck, Mail, Lock, User, Key, Bell, Smartphone } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';

export default function AdminSettings() {
  const { t } = useTranslation();
  const { user, updateAdminCredentials } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('security'); // 'profile', 'security', 'notifications'

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeTab === 'security' && !formData.currentPassword) {
      alert(t('admin.settings.currentPasswordReq', 'Enter your current password to change it.'));
      return;
    }
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert(t('admin.settings.passwordsNotMatch', 'Passwords do not match'));
      return;
    }
    if (activeTab === 'security' && !formData.newPassword) return;
    setIsLoading(true);
    try {
      const credentials = activeTab === 'security'
        ? { currentPassword: formData.currentPassword, password: formData.newPassword }
        : { name: formData.name, email: formData.email };
      const response = await updateAdminCredentials(credentials);
      alert(t('admin.settings.updateSuccess', 'Settings updated successfully'));
      setFormData(prev => ({
        ...prev,
        name: response.user?.name ?? prev.name,
        email: response.user?.email ?? prev.email,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (err) {
      alert(err.message || t('admin.settings.updateFailed', 'Failed to update settings'));
    } finally {
      setIsLoading(false);
    }
  };

  const getTabStyle = (isActive) => ({
    width: '100%', 
    justifyContent: 'flex-start', 
    padding: '12px 16px', 
    marginBottom: 8, 
    display: 'flex', 
    alignItems: 'center', 
    gap: 12, 
    borderRadius: 8, 
    cursor: 'pointer', 
    transition: 'all 0.2s', 
    background: isActive ? 'rgba(255, 138, 0, 0.1)' : 'transparent', 
    color: isActive ? '#ff8a00' : '#64748b',
    borderLeft: isActive ? '3px solid #ff8a00' : '3px solid transparent'
  });

  return (
    <div style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'SYSTEM', className: 'badge-orange' }}
          title={t('admin.settings.title', 'Account Settings')}
          subtitle={t('admin.settings.subtitle', 'Manage your administrator profile, security preferences, and system notifications.')}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: 32, marginTop: 32 }}>
          {/* Left Sidebar Menu */}
          <div className="settings-sidebar">
            <div className="card" style={{ padding: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(3, 3, 89, 0.05)' }}>
              <div 
                onClick={() => setActiveTab('profile')}
                style={getTabStyle(activeTab === 'profile')}
              >
                <User size={18} />
                <span style={{ fontWeight: 600 }}>{t('admin.settings.profile', 'Profile Information')}</span>
              </div>
              
              <div 
                onClick={() => setActiveTab('security')}
                style={getTabStyle(activeTab === 'security')}
              >
                <ShieldCheck size={18} />
                <span style={{ fontWeight: 600 }}>{t('admin.settings.security', 'Security & Password')}</span>
              </div>

              <div 
                onClick={() => setActiveTab('notifications')}
                style={{ ...getTabStyle(activeTab === 'notifications'), marginBottom: 0 }}
              >
                <Bell size={18} />
                <span style={{ fontWeight: 600 }}>{t('admin.settings.notifications', 'Notifications')}</span>
              </div>
            </div>
          </div>

          {/* Right Content Area */}
          <div>
            <form onSubmit={handleSubmit}>
              
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="card" style={{ animation: 'fadeIn 0.3s ease-out', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(3, 3, 89, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #030359 0%, #15158a 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '1.5rem',
                      fontWeight: 'bold',
                      boxShadow: '0 4px 12px rgba(3, 3, 89, 0.2)'
                    }}>
                      {formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#030359', fontWeight: 700, fontSize: '1.25rem' }}>{t('admin.settings.profile', 'Personal Profile')}</h3>
                      <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>Update your photo and personal details.</p>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 24 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#030359', fontWeight: 600, marginBottom: 8 }}>
                      <User size={16} color="#ff8a00" />
                      {t('admin.settings.name', 'Full Name')}
                    </label>
                    <input className="input" type="text"
                      value={formData.name}
                      onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                      placeholder={t('admin.settings.name', 'Full Name')}
                      style={{ background: '#ffffff', borderColor: '#cbd5e1', color: '#030359' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 32 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#030359', fontWeight: 600, marginBottom: 8 }}>
                      <Mail size={16} color="#ff8a00" />
                      {t('admin.settings.email', 'Email Address')}
                    </label>
                    <input className="input" type="email"
                      value={formData.email}
                      onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                      style={{ background: '#ffffff', borderColor: '#cbd5e1', color: '#030359' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 24, borderTop: '1px solid #e2e8f0' }}>
                    <button type="submit" className="btn btn-primary" style={{ background: '#ff8a00', color: '#fff', border: 'none' }} disabled={isLoading}>
                      <Save size={16} style={{ marginRight: 8 }} />
                      {t('admin.settings.saveChanges', 'Save Profile')}
                    </button>
                  </div>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="card" style={{ animation: 'fadeIn 0.3s ease-out', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(3, 3, 89, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: 'rgba(255, 138, 0, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ff8a00',
                    }}>
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#030359', fontWeight: 700, fontSize: '1.25rem' }}>{t('admin.settings.security', 'Security Settings')}</h3>
                      <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>{t('admin.settings.securityDesc', 'Manage your password and authentication methods.')}</p>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 24 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#030359', fontWeight: 600, marginBottom: 8 }}>
                      <Lock size={16} color="#ff8a00" />
                      {t('admin.settings.currentPassword', 'Current Password')}
                    </label>
                    <input className="input" type="password" autoComplete="current-password" value={formData.currentPassword}
                      onChange={e => setFormData(p => ({ ...p, currentPassword: e.target.value }))}
                      style={{ background: '#ffffff', borderColor: '#cbd5e1', color: '#030359' }}
                    />
                    <span style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 6, display: 'block' }}>{t('admin.settings.currentPasswordReq', 'Required to change your password.')}</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
                    <div className="form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#030359', fontWeight: 600, marginBottom: 8 }}>
                        <Key size={16} color="#ff8a00" />
                        {t('admin.settings.newPassword', 'New Password')}
                      </label>
                      <input className="input" type="password" autoComplete="new-password" minLength={12} maxLength={128}
                        pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{12,128}$"
                        title={t('admin.settings.passwordRule', 'Use 12–128 characters with uppercase and lowercase letters, a number, and a symbol.')}
                        value={formData.newPassword}
                        onChange={e => setFormData(p => ({ ...p, newPassword: e.target.value }))}
                        style={{ background: '#ffffff', borderColor: '#cbd5e1', color: '#030359' }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{ color: '#030359', fontWeight: 600, marginBottom: 8, display: 'block' }}>{t('admin.settings.confirmPassword', 'Confirm New Password')}</label>
                      <input className="input" type="password" autoComplete="new-password" minLength={12} maxLength={128}
                        value={formData.confirmPassword}
                        onChange={e => setFormData(p => ({ ...p, confirmPassword: e.target.value }))}
                        style={{ background: '#ffffff', borderColor: '#cbd5e1', color: '#030359' }}
                      />
                    </div>
                  </div>

                  {/* 2FA Promo */}
                  <div style={{ padding: '20px', background: 'rgba(3, 3, 89, 0.02)', border: '1px solid rgba(3, 3, 89, 0.1)', borderRadius: 12, marginBottom: 32, display: 'flex', gap: 16 }}>
                    <Smartphone size={24} color="#030359" style={{ flexShrink: 0, marginTop: 4 }} />
                    <div>
                      <h4 style={{ margin: '0 0 8px 0', color: '#030359', fontSize: '1rem', fontWeight: 700 }}>{t('admin.settings.twoFactor', 'Two-Factor Authentication (2FA)')}</h4>
                      <p style={{ margin: '0 0 16px 0', color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5 }}>
                        {t('admin.settings.twoFactorDesc', 'Add an extra layer of security to your account by enabling two-factor authentication.')}
                      </p>
                      <button type="button" className="btn btn-sm" style={{ background: '#030359', color: '#fff', border: 'none' }}>
                        {t('admin.settings.enable', 'Enable 2FA')}
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 24, borderTop: '1px solid #e2e8f0' }}>
                    <button type="submit" className="btn btn-primary" style={{ background: '#ff8a00', color: '#fff', border: 'none' }} disabled={isLoading || !formData.newPassword}>
                      <Save size={16} style={{ marginRight: 8 }} />
                      {t('admin.settings.saveChanges', 'Update Password')}
                    </button>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div className="card" style={{ animation: 'fadeIn 0.3s ease-out', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(3, 3, 89, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: 'rgba(3, 3, 89, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#030359',
                    }}>
                      <Bell size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#030359', fontWeight: 700, fontSize: '1.25rem' }}>{t('admin.settings.notificationsTab.title', 'Notification Preferences')}</h3>
                      <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>{t('admin.settings.notificationsTab.subtitle', 'Choose how you want to be notified about system events.')}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
                    {[
                      { label: t('admin.settings.notificationsTab.newUserReg', 'New User Registrations'), desc: t('admin.settings.notificationsTab.newUserRegDesc', 'Get notified when a new user registers on the platform.') },
                      { label: t('admin.settings.notificationsTab.systemAlerts', 'System Alerts'), desc: t('admin.settings.notificationsTab.systemAlertsDesc', 'Critical system errors, downtime, or security warnings.') },
                      { label: t('admin.settings.notificationsTab.appSubmissions', 'Application Submissions'), desc: t('admin.settings.notificationsTab.appSubmissionsDesc', 'When new job/tender/internship applications are received.') },
                      { label: t('admin.settings.notificationsTab.weeklyReport', 'Weekly Analytics Report'), desc: t('admin.settings.notificationsTab.weeklyReportDesc', 'Receive a summary of platform activity every Monday.') }
                    ].map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '16px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                        <input type="checkbox" defaultChecked style={{ marginTop: 4, width: 16, height: 16, accentColor: '#ff8a00' }} />
                        <div>
                          <div style={{ color: '#030359', fontWeight: 600, marginBottom: 4 }}>{item.label}</div>
                          <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 24, borderTop: '1px solid #e2e8f0' }}>
                    <button type="button" className="btn btn-primary" style={{ background: '#ff8a00', color: '#fff', border: 'none' }} onClick={() => alert(t('admin.settings.notificationsTab.prefsSaved', 'Preferences saved!'))}>
                      <Save size={16} style={{ marginRight: 8 }} />
                      {t('admin.settings.notificationsTab.savePrefs', 'Save Preferences')}
                    </button>
                  </div>
                </div>
              )}

            </form>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
