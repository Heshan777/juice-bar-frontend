// client/src/components/AuthModal.jsx — Premium Redesign with Forgot Password
import { useState, useEffect, useRef } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { loginUser, registerUser, googleAuth, forgotPassword, extractApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { GOOGLE_CLIENT_ID } from '../config/env';

/* ── Floating Orb (decorative background particle) ─────── */
function FloatingOrb({ style }) {
    return <div className="auth-orb" style={style} />;
}

/* ── Eye icon for password visibility ─────────────────── */
function EyeIcon({ visible }) {
    return visible ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export default function AuthModal({ open, onClose, showToast }) {
    const [tab, setTab] = useState('login'); // 'login' | 'register' | 'forgot'
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotSent, setForgotSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [gLoading, setGLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [animating, setAnimating] = useState(false);
    const { login } = useAuth();
    const firstInputRef = useRef(null);

    /* Trigger mount animation */
    useEffect(() => {
        if (open) {
            setTimeout(() => setMounted(true), 10);
            setTimeout(() => firstInputRef.current?.focus(), 400);
        } else {
            setMounted(false);
        }
    }, [open]);

    /* Lock body scroll when modal is open */
    useEffect(() => {
        if (open) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const switchTab = (newTab) => {
        if (newTab === tab) return;
        setAnimating(true);
        setError('');
        setForgotSent(false);
        setTimeout(() => {
            setTab(newTab);
            setAnimating(false);
        }, 200);
    };

    /* ── Email / Password submit ─────────────────────── */
    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = tab === 'login'
                ? await loginUser({ email: form.email, password: form.password })
                : await registerUser(form);
            const { token, ...userData } = res.data.data;
            login(userData, token);
            showToast(`Welcome, ${userData.name.split(' ')[0]}! 🍓`, 'success');
            handleClose();
        } catch (err) {
            setError(extractApiErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    /* ── Forgot Password submit ─────────────────────── */
    const submitForgot = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await forgotPassword(forgotEmail);
            setForgotSent(true);
        } catch (err) {
            setError(extractApiErrorMessage(err, 'Failed to send link. Please try again.'));
        } finally {
            setLoading(false);
        }
    };

    /* ── Google OAuth ────────────────────────────────── */
    const handleGoogleSuccess = async (credentialResponse) => {
        setGLoading(true);
        setError('');
        try {
            const res = await googleAuth(credentialResponse.credential);
            const { token, ...userData } = res.data.data;
            login(userData, token);
            showToast(`Welcome, ${userData.name.split(' ')[0]}! 🍓`, 'success');
            handleClose();
        } catch {
            setError('Google sign-in failed. Please try again.');
        } finally {
            setGLoading(false);
        }
    };

    const handleClose = () => {
        setMounted(false);
        setTimeout(() => {
            onClose();
            setError('');
            setForm({ name: '', email: '', password: '' });
            setForgotEmail('');
            setForgotSent(false);
            setShowPass(false);
            setTab('login');
        }, 350);
    };

    if (!open) return null;

    const isForgot = tab === 'forgot';

    return (
        <div
            className={`auth-overlay${mounted ? ' auth-overlay--open' : ''}`}
            onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
            role="dialog"
            aria-modal="true"
            aria-label={tab === 'login' ? 'Sign In' : tab === 'register' ? 'Create Account' : 'Forgot Password'}
        >
            {/* Backdrop blur blobs */}
            <FloatingOrb style={{ top: '10%', left: '15%', width: 300, height: 300, animationDelay: '0s' }} />
            <FloatingOrb style={{ top: '60%', right: '10%', width: 200, height: 200, animationDelay: '2s' }} />
            <FloatingOrb style={{ bottom: '5%', left: '40%', width: 160, height: 160, animationDelay: '4s' }} />

            <div className={`auth-panel${mounted ? ' auth-panel--open' : ''}`}>

                {/* ── Left decorative column ──────────────── */}
                <div className="auth-deco">
                    <div className="auth-deco__inner">
                        <div className="auth-deco__logo">🍓</div>
                        <h2 className="auth-deco__title">
                            {isForgot ? 'Reset\nPassword' : tab === 'login' ? 'Welcome\nBack' : 'Join the\nFamily'}
                        </h2>
                        <p className="auth-deco__sub">
                            {isForgot
                                ? "We'll email you a secure reset link instantly."
                                : tab === 'login'
                                    ? 'Your next cold-pressed adventure awaits.'
                                    : 'Fresh ingredients. Bold flavours. Delivered.'}
                        </p>

                        <div className="auth-deco__bubbles">
                            {['🥭', '🍋', '🫐', '🍉', '🥝'].map((e, i) => (
                                <span key={i} className="auth-bubble" style={{ animationDelay: `${i * 0.6}s` }}>{e}</span>
                            ))}
                        </div>

                        <div className="auth-deco__features">
                            {['100% natural ingredients', 'Same-day delivery', 'Loyalty rewards'].map((f, i) => (
                                <div key={i} className="auth-feature-item" style={{ animationDelay: `${0.4 + i * 0.15}s` }}>
                                    <span className="auth-feature-dot" />
                                    {f}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="auth-deco__gradient-ball" />
                </div>

                {/* ── Right form column ───────────────────── */}
                <div className="auth-form-col">

                    {/* Close button */}
                    <button className="auth-close" onClick={handleClose} aria-label="Close">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>

                    <div className="auth-form-inner">

                        {/* ── Forgot Password Flow ─────────── */}
                        {isForgot ? (
                            <>
                                <div className="auth-heading">
                                    <h1 className="auth-title">Forgot password?</h1>
                                    <p className="auth-subtitle">
                                        Remember it?{' '}
                                        <button className="auth-switch-link" onClick={() => switchTab('login')} type="button">
                                            Sign in
                                        </button>
                                    </p>
                                </div>

                                {forgotSent ? (
                                    <div className="auth-forgot-success">
                                        <div className="auth-forgot-success__icon">📬</div>
                                        <h3>Check your inbox</h3>
                                        <p>We sent a reset link to <strong>{forgotEmail}</strong>. It expires in 30 minutes.</p>
                                        <button className="btn btn-primary full-width" onClick={() => switchTab('login')} style={{ marginTop: '1.5rem' }}>
                                            Back to Sign In
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {error && (
                                            <div className="auth-error" role="alert">
                                                <span className="auth-error__icon">⚠</span>{error}
                                            </div>
                                        )}
                                        <p style={{ color: 'var(--text-2)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                                            Enter the email address associated with your account and we'll send you a password reset link.
                                        </p>
                                        <form onSubmit={submitForgot}>
                                            <div className="auth-field">
                                                <label className="auth-label" htmlFor="forgotEmail">Email Address</label>
                                                <div className="auth-input-wrap">
                                                    <span className="auth-input-icon">
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                                                        </svg>
                                                    </span>
                                                    <input
                                                        ref={firstInputRef}
                                                        id="forgotEmail"
                                                        type="email"
                                                        value={forgotEmail}
                                                        onChange={e => setForgotEmail(e.target.value)}
                                                        placeholder="jane@example.com"
                                                        required
                                                        autoComplete="email"
                                                        className="auth-input"
                                                    />
                                                </div>
                                            </div>
                                            <button
                                                type="submit"
                                                className="auth-submit"
                                                disabled={loading}
                                                style={{ marginTop: '1rem' }}
                                            >
                                                {loading ? (
                                                    <span className="auth-submit__inner">
                                                        <span className="auth-spinner auth-spinner--light" />Sending link…
                                                    </span>
                                                ) : (
                                                    <span className="auth-submit__inner">
                                                        Send Reset Link
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                                                        </svg>
                                                    </span>
                                                )}
                                            </button>
                                        </form>
                                    </>
                                )}
                            </>
                        ) : (
                            <>
                                {/* Heading */}
                                <div className="auth-heading">
                                    <h1 className="auth-title">
                                        {tab === 'login' ? 'Sign in' : 'Create account'}
                                    </h1>
                                    <p className="auth-subtitle">
                                        {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
                                        {' '}
                                        <button
                                            className="auth-switch-link"
                                            onClick={() => switchTab(tab === 'login' ? 'register' : 'login')}
                                            type="button"
                                        >
                                            {tab === 'login' ? 'Register' : 'Sign in'}
                                        </button>
                                    </p>
                                </div>

                                {/* Tab pill switcher */}
                                <div className="auth-tab-switcher" role="tablist">
                                    <div
                                        className="auth-tab-track"
                                        style={{ transform: tab === 'register' ? 'translateX(100%)' : 'translateX(0%)' }}
                                    />
                                    <button
                                        role="tab"
                                        aria-selected={tab === 'login'}
                                        className={`auth-tab-pill${tab === 'login' ? ' active' : ''}`}
                                        onClick={() => switchTab('login')}
                                        id="loginTab"
                                    >
                                        Sign In
                                    </button>
                                    <button
                                        role="tab"
                                        aria-selected={tab === 'register'}
                                        className={`auth-tab-pill${tab === 'register' ? ' active' : ''}`}
                                        onClick={() => switchTab('register')}
                                        id="registerTab"
                                    >
                                        Register
                                    </button>
                                </div>

                                {/* Error message */}
                                {error && (
                                    <div className="auth-error" role="alert">
                                        <span className="auth-error__icon">⚠</span>
                                        {error}
                                    </div>
                                )}

                                {/* Google button */}
                                {GOOGLE_CLIENT_ID && (
                                    <>
                                        <div className="auth-google-wrap">
                                            {gLoading ? (
                                                <div className="auth-google-loading">
                                                    <span className="auth-spinner" />
                                                    Signing in with Google...
                                                </div>
                                            ) : (
                                                <GoogleLogin
                                                    onSuccess={handleGoogleSuccess}
                                                    onError={() => setError('Google sign-in was cancelled or failed.')}
                                                    useOneTap={false}
                                                    theme="outline"
                                                    size="large"
                                                    text="continue_with"
                                                    shape="rectangular"
                                                    width="340"
                                                />
                                            )}
                                        </div>

                                        {/* Divider */}
                                        <div className="auth-or">
                                            <span className="auth-or__line" />
                                            <span className="auth-or__text">or continue with email</span>
                                            <span className="auth-or__line" />
                                        </div>
                                    </>
                                )}

                                {/* Form */}
                                <form
                                    onSubmit={submit}
                                    id="authForm"
                                    className={`auth-fields${animating ? ' auth-fields--exit' : ''}`}
                                    noValidate
                                >
                                    {/* Name field — register only */}
                                    <div className={`auth-field-wrap${tab === 'register' ? ' auth-field-wrap--show' : ''}`}>
                                        <div className="auth-field">
                                            <label className="auth-label" htmlFor="authName">Full Name</label>
                                            <div className="auth-input-wrap">
                                                <span className="auth-input-icon">
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
                                                    </svg>
                                                </span>
                                                <input
                                                    id="authName"
                                                    name="name"
                                                    placeholder="Jane Doe"
                                                    value={form.name}
                                                    onChange={handle}
                                                    required={tab === 'register'}
                                                    autoComplete="name"
                                                    className="auth-input"
                                                    tabIndex={tab === 'register' ? 0 : -1}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="auth-field">
                                        <label className="auth-label" htmlFor="authEmail">Email Address</label>
                                        <div className="auth-input-wrap">
                                            <span className="auth-input-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                                                </svg>
                                            </span>
                                            <input
                                                ref={firstInputRef}
                                                id="authEmail"
                                                type="email"
                                                name="email"
                                                placeholder="jane@example.com"
                                                value={form.email}
                                                onChange={handle}
                                                required
                                                autoComplete="email"
                                                className="auth-input"
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div className="auth-field">
                                        <label className="auth-label" htmlFor="authPassword">
                                            Password
                                            {tab === 'login' && (
                                                <button
                                                    type="button"
                                                    className="auth-forgot"
                                                    onClick={() => switchTab('forgot')}
                                                >
                                                    Forgot password?
                                                </button>
                                            )}
                                        </label>
                                        <div className="auth-input-wrap">
                                            <span className="auth-input-icon">
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                                                </svg>
                                            </span>
                                            <input
                                                id="authPassword"
                                                type={showPass ? 'text' : 'password'}
                                                name="password"
                                                placeholder="••••••••"
                                                value={form.password}
                                                onChange={handle}
                                                required
                                                autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                                                className="auth-input auth-input--pass"
                                            />
                                            <button
                                                type="button"
                                                className="auth-eye"
                                                onClick={() => setShowPass(v => !v)}
                                                aria-label={showPass ? 'Hide password' : 'Show password'}
                                            >
                                                <EyeIcon visible={showPass} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        className="auth-submit"
                                        disabled={loading}
                                        id="authSubmitBtn"
                                    >
                                        {loading ? (
                                            <span className="auth-submit__inner">
                                                <span className="auth-spinner auth-spinner--light" />
                                                {tab === 'login' ? 'Signing in…' : 'Creating account…'}
                                            </span>
                                        ) : (
                                            <span className="auth-submit__inner">
                                                {tab === 'login' ? 'Sign In' : 'Create Account'}
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                                                </svg>
                                            </span>
                                        )}
                                    </button>
                                </form>

                                {/* Terms */}
                                <p className="auth-terms">
                                    By continuing, you agree to our{' '}
                                    <span className="auth-terms__link">Terms</span> &{' '}
                                    <span className="auth-terms__link">Privacy Policy</span>
                                </p>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
