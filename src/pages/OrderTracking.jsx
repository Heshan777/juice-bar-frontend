// client/src/pages/OrderTracking.jsx — Premium order tracking page
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { trackOrder } from '../services/api';

// ── Order pipeline stages ──────────────────────────────────────────────────
const STAGES = [
    {
        key: 'placed',
        icon: '🛍️',
        label: 'Order Placed',
        desc: 'We received your order and it\'s in our system.',
    },
    {
        key: 'paid',
        icon: '💳',
        label: 'Payment Confirmed',
        desc: 'Your payment has been verified and accepted.',
    },
    {
        key: 'preparing',
        icon: '🍓',
        label: 'Being Prepared',
        desc: 'Our team is freshly blending your order right now.',
    },
    {
        key: 'ready',
        icon: '📦',
        label: 'Ready for Pickup',
        desc: 'Your order is packed and waiting for you!',
    },
    {
        key: 'delivered',
        icon: '✅',
        label: 'Delivered',
        desc: 'Enjoy your fresh SplashBar juice! 🍹',
    },
];

// ── Map DB status + paymentStatus → active stage index ────────────────────
function getActiveStep(order) {
    if (!order) return -1;
    if (order.status === 'delivered') return 5; // all done
    if (order.status === 'preparing') return 3;
    if (order.status === 'confirmed' && order.paymentStatus === 'paid') return 2;
    if (order.paymentStatus === 'paid') return 2;
    if (order.status === 'confirmed') return 1;
    if (order.status === 'cancelled') return -2; // special: cancelled
    return 1; // placed
}

// ── A single step in the tracker ──────────────────────────────────────────
function TrackStep({ stage, index, activeStep, totalSteps }) {
    const done = index < activeStep;
    const active = index === activeStep - 1;
    const pending = !done && !active;
    const isLast = index === totalSteps - 1;

    return (
        <div className="track-step">
            {/* Connector line — hidden for first step */}
            <div className={`track-line${index === 0 ? ' hidden' : ''}${done ? ' done' : ''}`} />

            {/* Step circle */}
            <div className={`track-dot${done ? ' done' : active ? ' active' : ' pending'}`}>
                {done ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                ) : (
                    <span className="track-dot-icon">{stage.icon}</span>
                )}
                {active && <span className="track-pulse" />}
            </div>

            {/* Labels */}
            <div className={`track-label${active ? ' active' : done ? ' done' : ' pending'}`}>
                <span className="track-stage-name">{stage.label}</span>
                {(done || active) && (
                    <span className="track-stage-desc">{stage.desc}</span>
                )}
            </div>
        </div>
    );
}

export default function OrderTracking() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastRefreshed, setLastRefreshed] = useState(null);
    const [copied, setCopied] = useState(false);

    const fetchOrder = useCallback(async () => {
        try {
            const res = await trackOrder(orderId);
            setOrder(res.data.data);
            setLastRefreshed(new Date());
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Order not found. Check the order ID.');
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    // Initial load
    useEffect(() => { fetchOrder(); }, [fetchOrder]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            if (order?.status !== 'delivered' && order?.status !== 'cancelled') {
                fetchOrder();
            }
        }, 30000);
        return () => clearInterval(timer);
    }, [fetchOrder, order]);

    const activeStep = getActiveStep(order);
    const cancelled = order?.status === 'cancelled';

    const copyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const ref = order ? `#${String(order._id).slice(-8).toUpperCase()}` : orderId?.slice(-8).toUpperCase();

    return (
        <div className="track-page">
            {/* Minimal nav */}
            <nav className="track-nav">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon">🍓</span>
                    <span className="logo-text">SplashBar</span>
                </Link>
                <span className="track-nav-label">Order Tracking</span>
            </nav>

            <div className="track-container">
                {/* Header */}
                <div className="track-header">
                    <h1 className="track-title">Track Your Order</h1>
                    <code className="track-ref">{ref}</code>
                    {lastRefreshed && (
                        <p className="track-refreshed">
                            Last updated {lastRefreshed.toLocaleTimeString()} ·{' '}
                            <button className="track-refresh-btn" onClick={fetchOrder}>Refresh</button>
                        </p>
                    )}
                </div>

                {loading && (
                    <div className="track-loading">
                        <div className="payhere-spinner" style={{ margin: '0 auto 1rem' }} />
                        <p>Looking up your order…</p>
                    </div>
                )}

                {error && !loading && (
                    <div className="track-error">
                        <span style={{ fontSize: '3rem' }}>🔍</span>
                        <h2>Order Not Found</h2>
                        <p>{error}</p>
                        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Menu</Link>
                    </div>
                )}

                {order && !loading && (
                    <>
                        {/* Cancelled state */}
                        {cancelled && (
                            <div className="track-cancelled">
                                <span style={{ fontSize: '2.5rem' }}>❌</span>
                                <h2>Order Cancelled</h2>
                                <p>This order was cancelled. No payment was charged.</p>
                                <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Place a New Order</Link>
                            </div>
                        )}

                        {/* Step tracker */}
                        {!cancelled && (
                            <div className="track-card">
                                <div className="track-steps">
                                    {STAGES.map((stage, i) => (
                                        <TrackStep
                                            key={stage.key}
                                            stage={stage}
                                            index={i}
                                            activeStep={activeStep}
                                            totalSteps={STAGES.length}
                                        />
                                    ))}
                                </div>

                                {/* Delivered celebration */}
                                {order.status === 'delivered' && (
                                    <div className="track-delivered">
                                        🎉 Enjoy your juice, {order.firstName}!
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Order summary */}
                        <div className="track-summary-card">
                            <h3 className="track-section-title">Order Summary</h3>
                            {order.items.map((item, i) => (
                                <div key={i} className="track-item-row">
                                    <span>{item.name} <span className="track-qty">×{item.qty}</span></span>
                                    <span className="track-item-price">Rs. {(item.price * item.qty).toLocaleString()}</span>
                                </div>
                            ))}
                            <div className="track-total-row">
                                <span>Total</span>
                                <span>Rs. {order.total.toLocaleString()}</span>
                            </div>
                            {order.specialRequests && (
                                <div className="track-special">
                                    <span>📝 {order.specialRequests}</span>
                                </div>
                            )}
                            <div className="track-meta">
                                <span>Placed: {new Date(order.createdAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>

                        {/* Share tracking link */}
                        <div className="track-share">
                            <button className="track-share-btn" onClick={copyLink}>
                                {copied ? '✅ Link Copied!' : '🔗 Share Tracking Link'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
