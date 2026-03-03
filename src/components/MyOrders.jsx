// client/src/components/MyOrders.jsx — User's order history drawer
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders } from '../services/api';

const STATUS_COLORS = {
    pending: { bg: '#2a2000', color: '#f59e0b' },
    confirmed: { bg: '#001a2a', color: '#3b82f6' },
    preparing: { bg: '#1a1a00', color: '#eab308' },
    delivered: { bg: '#001a0a', color: '#22c55e' },
    cancelled: { bg: '#2a0000', color: '#ef4444' },
};
const PAY_COLORS = {
    paid: { bg: '#001a0a', color: '#22c55e' },
    pending: { bg: '#2a2000', color: '#f59e0b' },
    failed: { bg: '#2a0000', color: '#ef4444' },
    cancelled: { bg: '#1a1a1a', color: '#666' },
    refunded: { bg: '#1a001a', color: '#a855f7' },
};

function Badge({ label, colorMap }) {
    const style = colorMap[label] || { bg: '#1a1a1a', color: '#999' };
    return (
        <span style={{
            display: 'inline-block',
            padding: '2px 10px',
            borderRadius: '50px',
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            background: style.bg,
            color: style.color,
        }}>
            {label}
        </span>
    );
}

export default function MyOrders({ open, onClose }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        setLoading(true);
        setError('');
        getMyOrders()
            .then(r => setOrders(r.data.data))
            .catch(() => setError('Failed to load orders. Please try again.'))
            .finally(() => setLoading(false));
    }, [open]);

    return (
        <>
            <div className={`cart-overlay${open ? ' open' : ''}`} onClick={onClose} />
            <div className={`cart-drawer${open ? ' open' : ''}`} style={{ width: 'min(520px, 100vw)' }}>
                <div className="cart-header">
                    <h2>📦 My Orders</h2>
                    <button className="cart-close" onClick={onClose} aria-label="Close">✕</button>
                </div>

                <div className="cart-items" style={{ padding: '1rem 1.5rem', gap: '1rem', display: 'flex', flexDirection: 'column' }}>
                    {loading && (
                        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-2)' }}>
                            <div className="payhere-spinner" style={{ margin: '0 auto 1rem' }} />
                            Loading your orders…
                        </div>
                    )}
                    {error && <p style={{ color: 'var(--red)', textAlign: 'center' }}>{error}</p>}
                    {!loading && !error && orders.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
                            <p style={{ color: 'var(--text-2)' }}>No orders yet. Start by adding items to your cart!</p>
                        </div>
                    )}
                    {!loading && orders.map(order => (
                        <div key={order._id} style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '1.2rem',
                        }}>
                            {/* Header row */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                <div>
                                    <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--red)', fontSize: '0.9rem' }}>
                                        #{String(order._id).slice(-8).toUpperCase()}
                                    </span>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-3)' }}>
                                        {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                    <Badge label={order.status} colorMap={STATUS_COLORS} />
                                    <Badge label={order.paymentStatus} colorMap={PAY_COLORS} />
                                </div>
                            </div>

                            {/* Items */}
                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', marginBottom: '0.75rem' }}>
                                {order.items.map((item, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem', color: 'var(--text-2)' }}>
                                        <span>{item.name} <span style={{ color: 'var(--text-3)' }}>×{item.qty}</span></span>
                                        <span>Rs. {(item.price * item.qty).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Total */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, borderTop: '1px solid var(--border)', paddingTop: '0.6rem' }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--red)' }}>Rs. {order.total.toLocaleString()}</span>
                            </div>

                            {/* Track button */}
                            {order.status !== 'cancelled' && (
                                <Link
                                    to={`/track/${order._id}`}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.4rem',
                                        marginTop: '0.75rem',
                                        padding: '0.5rem',
                                        borderRadius: '8px',
                                        background: 'var(--bg3)',
                                        color: 'var(--text-2)',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                        transition: 'background 0.2s',
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bg3)'}
                                >
                                    📦 Track Order →
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
