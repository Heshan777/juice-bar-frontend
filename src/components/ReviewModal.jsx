// client/src/components/ReviewModal.jsx — Submit a review (logged-in users)
import { useState } from 'react';
import StarRating from './StarRating';
import { submitReview } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ReviewModal({ open, onClose, showToast }) {
    const { user } = useAuth();
    const [rating, setRating] = useState(0);
    const [text, setText] = useState('');
    const [role, setRole] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState(false);

    const reset = () => { setRating(0); setText(''); setRole(''); setError(''); setDone(false); };

    const handleClose = () => { onClose(); setTimeout(reset, 400); };

    const submit = async (e) => {
        e.preventDefault();
        if (rating === 0) { setError('Please select a star rating.'); return; }
        if (text.trim().length < 10) { setError('Review must be at least 10 characters.'); return; }

        setLoading(true);
        setError('');
        try {
            await submitReview({
                author: user.name,
                role: role.trim() || 'SplashBar Customer',
                text: text.trim(),
                rating,
                avatar: user.avatar || '',
            });
            setDone(true);
            showToast('Review submitted! It\'ll appear after approval 🍓');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`modal-overlay${open ? ' open' : ''}`} onClick={e => { if (e.target === e.currentTarget) handleClose(); }}>
            <div className="modal">
                <div className="modal-header">
                    <h2>✏️ Write a Review</h2>
                    <button className="cart-close" onClick={handleClose} aria-label="Close">✕</button>
                </div>

                {done ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🙏</div>
                        <h3 style={{ marginBottom: '0.5rem' }}>Thank you, {user?.name.split(' ')[0]}!</h3>
                        <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
                            Your review has been submitted and is pending approval.<br />
                            It'll appear in our Testimonials once reviewed.
                        </p>
                        <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={handleClose}>
                            Close
                        </button>
                    </div>
                ) : (
                    <form onSubmit={submit}>
                        {/* Star picker */}
                        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                            <p style={{ color: 'var(--text-2)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                                How would you rate your experience?
                            </p>
                            <StarRating value={rating} onChange={setRating} size="2.5rem" />
                            {rating > 0 && (
                                <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][rating]}
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Your Review</label>
                            <textarea
                                rows="4"
                                placeholder="Tell us about your experience at SplashBar…"
                                value={text}
                                onChange={e => setText(e.target.value)}
                                maxLength={500}
                                required
                                style={{ resize: 'vertical' }}
                            />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', textAlign: 'right', display: 'block' }}>
                                {text.length}/500
                            </span>
                        </div>

                        <div className="form-group">
                            <label>Your Role <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(optional)</span></label>
                            <input
                                type="text"
                                placeholder="e.g. Fitness Coach, Student, Parent…"
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                maxLength={60}
                            />
                        </div>

                        {error && <p style={{ color: 'var(--red)', fontSize: '0.88rem', marginBottom: '1rem' }}>{error}</p>}

                        <button type="submit" className="btn btn-primary full-width" disabled={loading}>
                            {loading ? 'Submitting…' : 'Submit Review'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
