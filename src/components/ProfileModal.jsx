// client/src/components/ProfileModal.jsx — User profile editor drawer
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/api';

export default function ProfileModal({ open, onClose, showToast }) {
    const { user, updateUser } = useAuth();
    const [tab, setTab] = useState('info'); // 'info' | 'password'
    const [form, setForm] = useState({ name: '', phone: '' });
    const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    useEffect(() => {
        if (open && user) {
            setForm({ name: user.name || '', phone: user.phone || '' });
            setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setError('');
            setTab('info');
        }
    }, [open, user]);

    const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    const handlePass = e => setPassForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const saveInfo = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setError('Name cannot be empty');
        setLoading(true); setError('');
        try {
            const res = await updateProfile({ name: form.name.trim(), phone: form.phone.trim() });
            const { token, ...userData } = res.data.data;
            updateUser(userData, token);
            showToast('Profile updated! ✅', 'success');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save. Please try again.');
        } finally { setLoading(false); }
    };

    const savePassword = async (e) => {
        e.preventDefault();
        setError('');
        if (passForm.newPassword !== passForm.confirmPassword) return setError('New passwords do not match');
        if (passForm.newPassword.length < 6) return setError('Password must be at least 6 characters');
        setLoading(true);
        try {
            const res = await updateProfile({
                currentPassword: passForm.currentPassword,
                newPassword: passForm.newPassword,
            });
            const { token, ...userData } = res.data.data;
            updateUser(userData, token);
            showToast('Password changed successfully! 🔒', 'success');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to change password. Please try again.');
        } finally { setLoading(false); }
    };

    const initials = user ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '';

    return (
        <>
            <div className={`cart-overlay${open ? ' open' : ''}`} onClick={onClose} />
            <div className={`cart-drawer profile-drawer${open ? ' open' : ''}`}>
                <div className="cart-header profile-modal-header">
                    <h2>👤 My Profile</h2>
                    <button className="cart-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                {/* Avatar + name banner */}
                <div className="profile-avatar-section">
                    {user?.avatar ? (
                        <img src={user.avatar} alt={user?.name} className="profile-avatar-img" referrerPolicy="no-referrer" />
                    ) : (
                        <div className="profile-avatar-initials">{initials}</div>
                    )}
                    <div>
                        <div className="profile-avatar-name">{user?.name}</div>
                        <div className="profile-avatar-email">{user?.email}</div>
                        {user?.role === 'admin' && <span className="profile-admin-badge">Admin</span>}
                    </div>
                </div>

                {/* Tab switcher */}
                <div className="profile-tab-switcher">
                    <button
                        className={`profile-tab${tab === 'info' ? ' active' : ''}`}
                        onClick={() => { setTab('info'); setError(''); }}
                    >Personal Info</button>
                    {/* Only show password tab for non-Google users */}
                    {!user?.googleId && (
                        <button
                            className={`profile-tab${tab === 'password' ? ' active' : ''}`}
                            onClick={() => { setTab('password'); setError(''); }}
                        >Change Password</button>
                    )}
                </div>

                <div className="cart-items profile-form-area">
                    {error && (
                        <div className="auth-error" role="alert" style={{ margin: '0 0 1rem' }}>
                            <span className="auth-error__icon">⚠</span>{error}
                        </div>
                    )}

                    {tab === 'info' && (
                        <form onSubmit={saveInfo}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handle}
                                    placeholder="Jane Doe"
                                    required
                                    autoComplete="name"
                                />
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    value={user?.email || ''}
                                    disabled
                                    className="input-disabled"
                                    title="Email cannot be changed"
                                />
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    name="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={handle}
                                    placeholder="0771234567"
                                    autoComplete="tel"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                                {loading ? 'Saving…' : 'Save Changes'}
                            </button>
                        </form>
                    )}

                    {tab === 'password' && (
                        <form onSubmit={savePassword}>
                            <div className="form-group">
                                <label>Current Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        name="currentPassword"
                                        type={showCurrent ? 'text' : 'password'}
                                        value={passForm.currentPassword}
                                        onChange={handlePass}
                                        placeholder="••••••••"
                                        required
                                        className="auth-input--pass"
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button type="button" className="auth-eye" onClick={() => setShowCurrent(v => !v)} aria-label="Toggle">
                                        {showCurrent ? '🙈' : '👁'}
                                    </button>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>New Password</label>
                                <div className="auth-input-wrap">
                                    <input
                                        name="newPassword"
                                        type={showNew ? 'text' : 'password'}
                                        value={passForm.newPassword}
                                        onChange={handlePass}
                                        placeholder="Min. 6 characters"
                                        required
                                        className="auth-input--pass"
                                        style={{ paddingRight: '2.5rem' }}
                                    />
                                    <button type="button" className="auth-eye" onClick={() => setShowNew(v => !v)} aria-label="Toggle">
                                        {showNew ? '🙈' : '👁'}
                                    </button>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <input
                                    name="confirmPassword"
                                    type="password"
                                    value={passForm.confirmPassword}
                                    onChange={handlePass}
                                    placeholder="Repeat new password"
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                                {loading ? 'Updating…' : '🔒 Update Password'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
}
