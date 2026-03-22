import { useState } from 'react';
import { Shield, User, LogOut, Key, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { authApi } from '../api/auth';

export default function Dashboard({ user, onLogout }) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      return setError('New passwords do not match');
    }

    if (newPassword.length < 8) {
      return setError('Password must be at least 8 characters long');
    }

    setIsLoading(true);

    try {
      await authApi.changePassword(currentPassword, newPassword);
      setSuccess('Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowPasswordForm(false), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>
      <p className="subtitle">You have successfully authenticated via cookies.</p>

      <div className="user-info">
        <div className="info-row">
          <div className="info-label"><User size={16} style={{display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom'}}/> User ID</div>
          <div className="info-value">{user.id}</div>
        </div>
        <div className="info-row">
          <div className="info-label">Email Address</div>
          <div className="info-value">{user.email}</div>
        </div>
        <div className="info-row">
          <div className="info-label"><Shield size={16} style={{display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom'}}/> Role</div>
          <div className="info-value">
            <span className={user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}>
              {user.role}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <button onClick={() => setShowPasswordForm(!showPasswordForm)} className="secondary">
          <Key size={18} />
          Change Password
        </button>
        <button onClick={onLogout} className="danger">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>

      {showPasswordForm && (
        <form onSubmit={handlePasswordChange} className="password-form">
          <h3>Update Password</h3>
          
          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="success-message" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(34, 197, 94, 0.1)', color: '#4ade80', borderRadius: '8px', marginBottom: '16px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
              <CheckCircle size={18} />
              <span>{success}</span>
            </div>
          )}

          <div className="input-group">
            <label>Current Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>New Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="New Password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="input-group">
            <label>Confirm New Password</label>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <button type="submit" className="primary" disabled={isLoading} style={{ marginTop: '16px' }}>
            {isLoading ? <Loader className="animate-spin" size={20} /> : 'Update Password'}
          </button>
        </form>
      )}
    </div>
  );
}
