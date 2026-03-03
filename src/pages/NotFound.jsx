// client/src/pages/NotFound.jsx — 404 page
import { Link } from 'react-router-dom';

export default function NotFound() {
    return (
        <div className="payment-page">
            <div className="payment-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '5rem', marginBottom: '0.5rem', lineHeight: 1 }}>🍓</div>
                <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '5rem', lineHeight: 1, color: 'var(--red)', marginBottom: '0.5rem' }}>
                    404
                </h1>
                <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Page Not Found</h2>
                <p style={{ color: 'var(--text-2)', marginBottom: '2rem' }}>
                    Looks like this juice got squeezed out of existence.<br />
                    Let's get you back to the good stuff.
                </p>
                <Link to="/" className="btn btn-primary">
                    Back to Home 🍓
                </Link>
            </div>
        </div>
    );
}
