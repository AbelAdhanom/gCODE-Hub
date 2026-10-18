import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import {
  Save,
  AlertCircle,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Key,
  Bell,
  Eye,
  EyeOff,
  CheckCircle2,
  Check,
  X,
  Shield,
  Sparkles
} from 'lucide-react';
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
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  // Live password validation checklist
  const passwordChecks = [
    { label: 'At least 12 characters', valid: formData.newPassword.length >= 12 },
    { label: 'Uppercase letter (A-Z)', valid: /[A-Z]/.test(formData.newPassword) },
    { label: 'Lowercase letter (a-z)', valid: /[a-z]/.test(formData.newPassword) },
    { label: 'At least one number (0-9)', valid: /\d/.test(formData.newPassword) },
    { label: 'Special symbol (!@#$%^&*)', valid: /[^A-Za-z0-9\s]/.test(formData.newPassword) },
  ];
  const isPasswordCriteriaMet = passwordChecks.every(c => c.valid);
  const isConfirmMatching = Boolean(formData.confirmPassword && formData.newPassword === formData.confirmPassword);
  const isConfirmMismatch = Boolean(formData.confirmPassword && formData.newPassword !== formData.confirmPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (activeTab === 'security') {
      if (!formData.currentPassword) {
        setFeedback({
          type: 'error',
          message: t('admin.settings.currentPasswordReq', 'Please enter your current password to make changes.'),
        });
        return;
      }
      if (!isPasswordCriteriaMet) {
        setFeedback({
          type: 'error',
          message: t('admin.settings.passwordRule', 'New password must be at least 12 characters and include uppercase, lowercase, numbers, and symbols.'),
        });
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setFeedback({
          type: 'error',
          message: t('admin.settings.passwordsNotMatch', 'Passwords do not match. Please verify.'),
        });
        return;
      }
    }

    setIsLoading(true);
    try {
      const credentials = activeTab === 'security'
        ? { currentPassword: formData.currentPassword, password: formData.newPassword }
        : { name: formData.name, email: formData.email };
      const response = await updateAdminCredentials(credentials);
      setFeedback({
        type: 'success',
        message: activeTab === 'security'
          ? t('admin.settings.passwordUpdated', 'Your password has been changed successfully!')
          : t('admin.settings.updateSuccess', 'Profile settings updated successfully!'),
      });
      setFormData(prev => ({
        ...prev,
        name: response.user?.name ?? prev.name,
        email: response.user?.email ?? prev.email,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || t('admin.settings.updateFailed', 'Failed to update settings. Please check your credentials.'),
      });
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
    borderRadius: 10,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    background: isActive ? 'linear-gradient(135deg, rgba(255, 138, 0, 0.12) 0%, rgba(255, 138, 0, 0.04) 100%)' : 'transparent',
    color: isActive ? '#ea580c' : '#64748b',
    fontWeight: isActive ? 700 : 500,
    border: isActive ? '1px solid rgba(255, 138, 0, 0.25)' : '1px solid transparent',
  });

  return (
    <div style={{ paddingTop: 28, paddingBottom: 48 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'SYSTEM', className: 'badge-orange' }}
          title={t('admin.settings.title', 'Account Settings')}
          subtitle={t('admin.settings.subtitle', 'Manage your administrator profile, security credentials, and preferences.')}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 28, marginTop: 28 }}>
          {/* Left Sidebar Menu */}
          <div className="settings-sidebar">
            <div
              className="card"
              style={{
                padding: '14px',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                background: '#ffffff',
              }}
            >
              <div onClick={() => { setActiveTab('security'); setFeedback(null); }} style={getTabStyle(activeTab === 'security')}>
                <ShieldCheck size={18} />
                <span>{t('admin.settings.security', 'Security & Password')}</span>
              </div>

              <div onClick={() => { setActiveTab('profile'); setFeedback(null); }} style={getTabStyle(activeTab === 'profile')}>
                <User size={18} />
                <span>{t('admin.settings.profile', 'Profile Information')}</span>
              </div>

              <div onClick={() => { setActiveTab('notifications'); setFeedback(null); }} style={{ ...getTabStyle(activeTab === 'notifications'), marginBottom: 0 }}>
                <Bell size={18} />
                <span>{t('admin.settings.notifications', 'Notifications')}</span>
              </div>
            </div>
          </div>

          {/* Right Content Area */}
          <div>
            <form onSubmit={handleSubmit}>

              {/* Feedback Alert Banner */}
              {feedback && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 18px',
                    borderRadius: 12,
                    marginBottom: 20,
                    animation: 'fadeIn 0.25s ease',
                    background: feedback.type === 'success' ? '#ecfdf5' : '#fef2f2',
                    border: `1px solid ${feedback.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
                    color: feedback.type === 'success' ? '#065f46' : '#991b1b',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {feedback.type === 'success' ? <CheckCircle2 size={18} color="#059669" /> : <AlertCircle size={18} color="#dc2626" />}
                    <span>{feedback.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 2 }}
                    aria-label="Dismiss message"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div
                  className="card"
                  style={{
                    animation: 'fadeIn 0.25s ease-out',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                    background: '#ffffff',
                    padding: '28px 32px',
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #f1f5f9' }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'linear-gradient(135deg, rgba(255, 138, 0, 0.15) 0%, rgba(255, 138, 0, 0.05) 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ea580c',
                        border: '1px solid rgba(255, 138, 0, 0.2)',
                      }}
                    >
                      <Shield size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                        {t('admin.settings.security', 'Security Settings')}
                      </h3>
                      <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                        {t('admin.settings.securityDesc', 'Update your administrator password and manage your authentication security.')}
                      </p>
                    </div>
                  </div>

                  {/* Current Password Field */}
                  <div className="form-group" style={{ marginBottom: 24 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e293b', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
                      <Lock size={15} color="#ea580c" />
                      {t('admin.settings.currentPassword', 'Current Password')}
                    </label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <input
                        className="input"
                        type={showCurrentPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your current password"
                        value={formData.currentPassword}
                        onChange={e => setFormData(p => ({ ...p, currentPassword: e.target.value }))}
                        style={{
                          width: '100%',
                          height: 44,
                          padding: '0 42px 0 14px',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: 10,
                          color: '#0f172a',
                          fontSize: '0.92rem',
                          boxSizing: 'border-box',
                          transition: 'all 0.2s ease',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(v => !v)}
                        aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                        style={{
                          position: 'absolute',
                          right: 8,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '6px',
                          borderRadius: 6,
                          transition: 'color 0.2s',
                        }}
                      >
                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 6, display: 'block' }}>
                      {t('admin.settings.currentPasswordReq', 'Required to verify your identity before changing your password.')}
                    </span>
                  </div>

                  {/* New Password & Confirm Password */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, marginBottom: 24 }}>
                    <div className="form-group">
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e293b', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
                        <Key size={15} color="#ea580c" />
                        {t('admin.settings.newPassword', 'New Password')}
                      </label>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input
                          className="input"
                          type={showNewPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          minLength={12}
                          maxLength={128}
                          placeholder="At least 12 characters"
                          value={formData.newPassword}
                          onChange={e => setFormData(p => ({ ...p, newPassword: e.target.value }))}
                          style={{
                            width: '100%',
                            height: 44,
                            padding: '0 42px 0 14px',
                            background: '#f8fafc',
                            border: `1px solid ${formData.newPassword && isPasswordCriteriaMet ? '#10b981' : '#cbd5e1'}`,
                            borderRadius: 10,
                            color: '#0f172a',
                            fontSize: '0.92rem',
                            boxSizing: 'border-box',
                            transition: 'all 0.2s ease',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(v => !v)}
                          aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                          style={{
                            position: 'absolute',
                            right: 8,
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '6px',
                            borderRadius: 6,
                            transition: 'color 0.2s',
                          }}
                        >
                          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label style={{ color: '#1e293b', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8, display: 'block' }}>
                        {t('admin.settings.confirmPassword', 'Confirm New Password')}
                      </label>
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <input
                          className="input"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          minLength={12}
                          maxLength={128}
                          placeholder="Re-enter your new password"
                          value={formData.confirmPassword}
                          onChange={e => setFormData(p => ({ ...p, confirmPassword: e.target.value }))}
                          style={{
                            width: '100%',
                            height: 44,
                            padding: '0 42px 0 14px',
                            background: '#f8fafc',
                            border: `1px solid ${isConfirmMismatch ? '#ef4444' : isConfirmMatching ? '#10b981' : '#cbd5e1'}`,
                            borderRadius: 10,
                            color: '#0f172a',
                            fontSize: '0.92rem',
                            boxSizing: 'border-box',
                            transition: 'all 0.2s ease',
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(v => !v)}
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          style={{
                            position: 'absolute',
                            right: 8,
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#64748b',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '6px',
                            borderRadius: 6,
                            transition: 'color 0.2s',
                          }}
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      {isConfirmMismatch && (
                        <span style={{ fontSize: '0.78rem', color: '#ef4444', marginTop: 4, display: 'block' }}>
                          Passwords do not match
                        </span>
                      )}
                      {isConfirmMatching && (
                        <span style={{ fontSize: '0.78rem', color: '#10b981', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Check size={13} /> Passwords match
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Password Requirements Checklist Card */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      padding: '16px 20px',
                      marginBottom: 28,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                      <Sparkles size={16} color="#ea580c" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Password Strength Requirements
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px 16px' }}>
                      {passwordChecks.map((check, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: '0.8rem',
                            color: check.valid ? '#059669' : '#64748b',
                            fontWeight: check.valid ? 600 : 400,
                            transition: 'color 0.2s ease',
                          }}
                        >
                          <div
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              background: check.valid ? '#10b981' : '#e2e8f0',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              transition: 'all 0.2s ease',
                            }}
                          >
                            {check.valid ? <Check size={10} strokeWidth={3} /> : <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#94a3b8' }} />}
                          </div>
                          <span>{check.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
                    <button
                      type="submit"
                      className="btn"
                      style={{
                        background: 'linear-gradient(135deg, #ff8a00 0%, #f27c22 100%)',
                        color: '#fff',
                        border: 'none',
                        height: 42,
                        padding: '0 24px',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        boxShadow: '0 4px 14px rgba(242, 124, 34, 0.28)',
                        cursor: isLoading ? 'wait' : 'pointer',
                        opacity: (!formData.newPassword || isLoading) ? 0.65 : 1,
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      disabled={isLoading || !formData.newPassword}
                    >
                      <Save size={16} />
                      {isLoading ? 'Updating…' : t('admin.settings.saveChanges', 'Update Password')}
                    </button>
                  </div>
                </div>
              )}

              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div
                  className="card"
                  style={{
                    animation: 'fadeIn 0.25s ease-out',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                    background: '#ffffff',
                    padding: '28px 32px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #f1f5f9' }}>
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #030359 0%, #15158a 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '1.4rem',
                        fontWeight: 800,
                        boxShadow: '0 4px 14px rgba(3, 3, 89, 0.2)',
                      }}
                    >
                      {formData.name ? formData.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                        {t('admin.settings.profile', 'Personal Profile')}
                      </h3>
                      <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                        Update your administrator name and contact email address.
                      </p>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 20 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e293b', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
                      <User size={15} color="#ea580c" />
                      {t('admin.settings.name', 'Full Name')}
                    </label>
                    <input
                      className="input"
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                      placeholder={t('admin.settings.name', 'Full Name')}
                      style={{
                        width: '100%',
                        height: 44,
                        padding: '0 14px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: 10,
                        color: '#0f172a',
                        fontSize: '0.92rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 28 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#1e293b', fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>
                      <Mail size={15} color="#ea580c" />
                      {t('admin.settings.email', 'Email Address')}
                    </label>
                    <input
                      className="input"
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                      style={{
                        width: '100%',
                        height: 44,
                        padding: '0 14px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: 10,
                        color: '#0f172a',
                        fontSize: '0.92rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
                    <button
                      type="submit"
                      className="btn"
                      style={{
                        background: 'linear-gradient(135deg, #ff8a00 0%, #f27c22 100%)',
                        color: '#fff',
                        border: 'none',
                        height: 42,
                        padding: '0 24px',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        boxShadow: '0 4px 14px rgba(242, 124, 34, 0.28)',
                        cursor: isLoading ? 'wait' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      disabled={isLoading}
                    >
                      <Save size={16} />
                      {isLoading ? 'Saving…' : t('admin.settings.saveChanges', 'Save Profile')}
                    </button>
                  </div>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div
                  className="card"
                  style={{
                    animation: 'fadeIn 0.25s ease-out',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                    background: '#ffffff',
                    padding: '28px 32px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #f1f5f9' }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        background: 'rgba(3, 3, 89, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#030359',
                        border: '1px solid rgba(3, 3, 89, 0.15)',
                      }}
                    >
                      <Bell size={24} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                        {t('admin.settings.notificationsTab.title', 'Notification Preferences')}
                      </h3>
                      <p style={{ margin: '3px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                        {t('admin.settings.notificationsTab.subtitle', 'Configure system event notifications and administrative alert digests.')}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
                    {[
                      { label: t('admin.settings.notificationsTab.newUserReg', 'New User Registrations'), desc: t('admin.settings.notificationsTab.newUserRegDesc', 'Get notified when a new user registers on the platform.') },
                      { label: t('admin.settings.notificationsTab.systemAlerts', 'System Alerts'), desc: t('admin.settings.notificationsTab.systemAlertsDesc', 'Critical system errors, downtime, or security warnings.') },
                      { label: t('admin.settings.notificationsTab.appSubmissions', 'Application Submissions'), desc: t('admin.settings.notificationsTab.appSubmissionsDesc', 'When new job, tender, or internship applications are received.') },
                      { label: t('admin.settings.notificationsTab.weeklyReport', 'Weekly Analytics Report'), desc: t('admin.settings.notificationsTab.weeklyReportDesc', 'Receive a summary of platform activity every Monday.') }
                    ].map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 14,
                          padding: '16px 18px',
                          background: '#f8fafc',
                          borderRadius: 12,
                          border: '1px solid #e2e8f0',
                          transition: 'border-color 0.2s',
                        }}
                      >
                        <input
                          type="checkbox"
                          defaultChecked
                          style={{ marginTop: 3, width: 18, height: 18, accentColor: '#ff8a00', cursor: 'pointer' }}
                        />
                        <div>
                          <div style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.92rem', marginBottom: 2 }}>{item.label}</div>
                          <div style={{ color: '#64748b', fontSize: '0.82rem' }}>{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 20, borderTop: '1px solid #f1f5f9' }}>
                    <button
                      type="button"
                      className="btn"
                      style={{
                        background: 'linear-gradient(135deg, #ff8a00 0%, #f27c22 100%)',
                        color: '#fff',
                        border: 'none',
                        height: 42,
                        padding: '0 24px',
                        borderRadius: 10,
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        boxShadow: '0 4px 14px rgba(242, 124, 34, 0.28)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                      onClick={() => setFeedback({ type: 'success', message: t('admin.settings.notificationsTab.prefsSaved', 'Notification preferences saved!') })}
                    >
                      <Save size={16} />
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
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
