// client/src/pages/AdminDashboard.jsx — Admin dashboard with stats, orders, reviews
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    getAdminStats, getAdminOrders, updateOrderStatus,
    adminApproveReview, adminDeleteReview, getAdminReviews,
    adminGetProducts, adminCreateProduct, adminUpdateProduct,
    adminDeleteProduct, adminToggleProduct,
} from '../services/api';
import StarRating from '../components/StarRating';

// ── Stat Card ───────────────────────────────────────────────
function StatCard({ icon, label, value, sub, color = 'var(--red)' }) {
    return (
        <div className="admin-stat-card">
            <div className="stat-icon" style={{ background: `${color}22`, color }}>{icon}</div>
            <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: '2px' }}>{sub}</div>}
            </div>
        </div>
    );
}

// ── Status badge ────────────────────────────────────────────
const BADGE = {
    pending: { bg: '#2a2000', fg: '#f59e0b' },
    confirmed: { bg: '#001a2a', fg: '#3b82f6' },
    preparing: { bg: '#1a2200', fg: '#84cc16' },
    delivered: { bg: '#001a0a', fg: '#22c55e' },
    cancelled: { bg: '#2a0000', fg: '#ef4444' },
    paid: { bg: '#001a0a', fg: '#22c55e' },
    failed: { bg: '#2a0000', fg: '#ef4444' },
};

function Badge({ label }) {
    const s = BADGE[label] || { bg: '#1a1a1a', fg: '#888' };
    return (
        <span style={{ padding: '2px 10px', borderRadius: '50px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', background: s.bg, color: s.fg, letterSpacing: '0.05em' }}>
            {label}
        </span>
    );
}

export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [tab, setTab] = useState('orders');
    const [stats, setStats] = useState(null);
    const [orders, setOrders] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    // Product modal state
    const [productModal, setProductModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); // null = create
    const [productForm, setProductForm] = useState({ name: '', description: '', price: '', category: 'cold-press', tag: '', imageFrame: '', available: true, sortOrder: 0 });
    const [productSaving, setProductSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null); // product id awaiting delete

    // Guard: redirect non-admins
    useEffect(() => {
        if (!user) { navigate('/'); return; }
        if (user.role !== 'admin') { navigate('/'); }
    }, [user, navigate]);

    const loadStats = useCallback(async () => {
        try {
            const r = await getAdminStats();
            setStats(r.data.data);
        } catch (_) { }
    }, []);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        try {
            const r = await getAdminOrders();
            setOrders(r.data.data);
        } catch (_) { }
        finally { setLoading(false); }
    }, []);

    const loadReviews = useCallback(async () => {
        setLoading(true);
        try {
            const r = await getAdminReviews();
            setReviews(r.data.data);
        } catch (_) { }
        finally { setLoading(false); }
    }, []);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        try {
            const r = await adminGetProducts();
            setProducts(r.data.data);
        } catch (_) { }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { loadStats(); }, [loadStats]);
    useEffect(() => {
        if (tab === 'orders') loadOrders();
        if (tab === 'reviews') loadReviews();
        if (tab === 'products') loadProducts();
    }, [tab, loadOrders, loadReviews, loadProducts]);

    // Product helpers
    const openProductModal = (p = null) => {
        setEditingProduct(p);
        setProductForm(p
            ? { name: p.name, description: p.description, price: p.price, category: p.category || 'cold-press', tag: p.tag || '', imageFrame: p.imageFrame, available: p.available, sortOrder: p.sortOrder || 0 }
            : { name: '', description: '', price: '', category: 'cold-press', tag: '', imageFrame: '', available: true, sortOrder: 0 }
        );
        setProductModal(true);
    };

    const saveProduct = async (e) => {
        e.preventDefault();
        setProductSaving(true);
        try {
            if (editingProduct) {
                await adminUpdateProduct(editingProduct._id, { ...productForm, price: Number(productForm.price), sortOrder: Number(productForm.sortOrder) });
            } else {
                await adminCreateProduct({ ...productForm, price: Number(productForm.price), sortOrder: Number(productForm.sortOrder) });
            }
            setProductModal(false);
            loadProducts();
            loadStats();
        } catch (_) { }
        finally { setProductSaving(false); }
    };

    const toggleAvailable = async (id) => {
        await adminToggleProduct(id);
        setProducts(prev => prev.map(p => p._id === id ? { ...p, available: !p.available } : p));
    };

    const confirmDeleteProduct = async () => {
        if (!deleteConfirm) return;
        await adminDeleteProduct(deleteConfirm);
        setProducts(prev => prev.filter(p => p._id !== deleteConfirm));
        setDeleteConfirm(null);
        loadStats();
    };

    const changeStatus = async (orderId, status) => {
        await updateOrderStatus(orderId, status);
        setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
    };

    const approveReview = async (id) => {
        await adminApproveReview(id);
        setReviews(prev => prev.filter(r => r._id !== id));
    };

    const deleteReview = async (id) => {
        await adminDeleteReview(id);
        setReviews(prev => prev.filter(r => r._id !== id));
    };

    if (!user || user.role !== 'admin') return null;

    return (
        <div className="admin-page">
            {/* Admin Navbar */}
            <nav className="admin-nav">
                <Link to="/" className="nav-logo">
                    <span className="logo-icon">🍓</span>
                    <span className="logo-text">SplashBar</span>
                    <span className="admin-badge-label">Admin</span>
                </Link>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {user.avatar && <img src={user.avatar} alt={user.name} className="nav-avatar" referrerPolicy="no-referrer" />}
                    <span style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>{user.name}</span>
                    <Link to="/" className="btn btn-ghost" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>← Back to Site</Link>
                </div>
            </nav>

            <div className="admin-content">
                <h1 className="admin-title">Dashboard</h1>

                {/* Stats */}
                {stats && (
                    <div className="admin-stats-grid">
                        <StatCard icon="📦" label="Total Orders" value={stats.totalOrders} sub={`${stats.paidOrders} paid`} />
                        <StatCard icon="💰" label="Revenue (Paid)" value={`Rs. ${(stats.totalRevenue || 0).toLocaleString()}`} color="#22c55e" />
                        <StatCard icon="⭐" label="Pending Reviews" value={stats.pendingReviews} color="#f59e0b" />
                        <StatCard icon="👤" label="Total Users" value={stats.totalUsers} color="#3b82f6" />
                    </div>
                )}

                {/* Tabs */}
                <div className="auth-tabs" style={{ maxWidth: 480, marginBottom: '1.5rem' }}>
                    <button className={`auth-tab${tab === 'orders' ? ' active' : ''}`} onClick={() => setTab('orders')}>📦 Orders</button>
                    <button className={`auth-tab${tab === 'reviews' ? ' active' : ''}`} onClick={() => setTab('reviews')}>
                        ⭐ Reviews {stats?.pendingReviews > 0 && <span className="review-badge">{stats.pendingReviews}</span>}
                    </button>
                    <button className={`auth-tab${tab === 'products' ? ' active' : ''}`} onClick={() => setTab('products')}>🥤 Products</button>
                </div>

                {loading && <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}><div className="payhere-spinner" style={{ margin: '0 auto 1rem' }} />Loading…</div>}

                {/* Orders Table */}
                {!loading && tab === 'orders' && (
                    <div className="admin-table-wrap">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order #</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map(o => (
                                    <tr key={o._id}>
                                        <td><code style={{ color: 'var(--red)', fontSize: '0.8rem' }}>#{String(o._id).slice(-8).toUpperCase()}</code></td>
                                        <td>
                                            <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{o.firstName} {o.lastName}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{o.email}</div>
                                        </td>
                                        <td style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>{o.items.map(i => `${i.name}×${i.qty}`).join(', ')}</td>
                                        <td style={{ fontWeight: 700 }}>Rs. {o.total.toLocaleString()}</td>
                                        <td><Badge label={o.paymentStatus} /></td>
                                        <td>
                                            <select
                                                value={o.status}
                                                onChange={e => changeStatus(o._id, e.target.value)}
                                                className="admin-select"
                                            >
                                                {['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'].map(s => (
                                                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                                            {new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                    </tr>
                                ))}
                                {orders.length === 0 && (
                                    <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)' }}>No orders found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Products Tab */}
                {!loading && tab === 'products' && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <button className="btn btn-primary" style={{ padding: '0.5rem 1.4rem', fontSize: '0.9rem' }} onClick={() => openProductModal()}>
                                + Add Product
                            </button>
                        </div>
                        <div className="admin-table-wrap">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Frame</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Tag</th>
                                        <th>Available</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p._id}>
                                            <td style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontFamily: 'monospace' }}>{p.imageFrame}</td>
                                            <td style={{ fontWeight: 600 }}>{p.name}</td>
                                            <td style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>{p.category}</td>
                                            <td style={{ fontWeight: 700, color: 'var(--red)' }}>Rs. {p.price.toLocaleString()}</td>
                                            <td>{p.tag ? <Badge label={p.tag} /> : <span style={{ color: 'var(--text-3)', fontSize: '0.78rem' }}>—</span>}</td>
                                            <td>
                                                <button
                                                    onClick={() => toggleAvailable(p._id)}
                                                    style={{
                                                        padding: '3px 10px', borderRadius: '50px', fontSize: '0.72rem',
                                                        fontWeight: 700, cursor: 'pointer', border: 'none',
                                                        background: p.available ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                                                        color: p.available ? '#22c55e' : '#ef4444',
                                                    }}
                                                >
                                                    {p.available ? '● On' : '○ Off'}
                                                </button>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                    <button className="btn btn-ghost" style={{ padding: '0.3rem 0.8rem', fontSize: '0.78rem' }} onClick={() => openProductModal(p)}>Edit</button>
                                                    {deleteConfirm === p._id ? (
                                                        <>
                                                            <button style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '0.72rem', background: 'var(--red)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700 }} onClick={confirmDeleteProduct}>Delete?</button>
                                                            <button style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '0.72rem', background: 'var(--bg3)', color: 'var(--text-2)', border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => setDeleteConfirm(null)}>Cancel</button>
                                                        </>
                                                    ) : (
                                                        <button style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '0.72rem', background: 'transparent', color: 'var(--text-3)', border: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => setDeleteConfirm(p._id)}>🗑</button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {products.length === 0 && (
                                        <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-3)' }}>No products found</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Product Add/Edit Modal */}
                {productModal && (
                    <div className="modal-overlay open" onClick={e => { if (e.target === e.currentTarget) setProductModal(false); }}>
                        <div className="modal" style={{ maxWidth: 480 }}>
                            <div className="modal-header">
                                <h3 style={{ fontWeight: 700 }}>{editingProduct ? 'Edit Product' : 'New Product'}</h3>
                                <button className="cart-close" onClick={() => setProductModal(false)}>✕</button>
                            </div>
                            <form onSubmit={saveProduct} style={{ padding: '1.2rem 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                                <div className="form-group">
                                    <label>Name *</label>
                                    <input value={productForm.name} onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Mango Madness" />
                                </div>
                                <div className="form-group">
                                    <label>Description *</label>
                                    <textarea rows="2" value={productForm.description} onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))} required placeholder="Short product description" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Price (Rs.) *</label>
                                        <input type="number" min="0" value={productForm.price} onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))} required placeholder="650" />
                                    </div>
                                    <div className="form-group">
                                        <label>Sort Order</label>
                                        <input type="number" min="0" value={productForm.sortOrder} onChange={e => setProductForm(f => ({ ...f, sortOrder: e.target.value }))} placeholder="0" />
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Category</label>
                                        <select value={productForm.category} onChange={e => setProductForm(f => ({ ...f, category: e.target.value }))}>
                                            <option value="cold-press">Cold Press</option>
                                            <option value="smoothie">Smoothie</option>
                                            <option value="detox">Detox</option>
                                            <option value="seasonal">Seasonal</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Tag</label>
                                        <select value={productForm.tag} onChange={e => setProductForm(f => ({ ...f, tag: e.target.value }))}>
                                            <option value="">None</option>
                                            <option value="bestseller">Bestseller</option>
                                            <option value="new">New</option>
                                            <option value="popular">Popular</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Image Frame Filename *</label>
                                    <input value={productForm.imageFrame} onChange={e => setProductForm(f => ({ ...f, imageFrame: e.target.value }))} required placeholder="e.g. 00130.png" />
                                    <small style={{ color: 'var(--text-3)', fontSize: '0.75rem' }}>Must match a file in the /frames/ folder on the server.</small>
                                </div>
                                <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem', flexWrap: 'nowrap' }}>
                                    <input type="checkbox" id="prodAvail" checked={productForm.available} onChange={e => setProductForm(f => ({ ...f, available: e.target.checked }))} style={{ width: 'auto' }} />
                                    <label htmlFor="prodAvail" style={{ margin: 0 }}>Available for ordering</label>
                                </div>
                                <button type="submit" className="btn btn-primary full-width" disabled={productSaving}>
                                    {productSaving ? 'Saving…' : (editingProduct ? 'Save Changes' : 'Add Product')}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Pending Reviews */}
                {!loading && tab === 'reviews' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {reviews.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-2)' }}>
                                ✅ No pending reviews — all caught up!
                            </div>
                        )}
                        {reviews.map(r => (
                            <div key={r._id} className="admin-review-card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, marginBottom: '2px' }}>{r.author}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-3)', marginBottom: '0.5rem' }}>{r.role}</div>
                                        <StarRating value={r.rating} size="1rem" />
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                                        {new Date(r.createdAt).toLocaleDateString('en-GB')}
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-2)', margin: '0.75rem 0', fontStyle: 'italic', lineHeight: 1.6 }}>{r.text}</p>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button className="btn btn-primary" style={{ padding: '0.4rem 1.2rem', fontSize: '0.85rem' }} onClick={() => approveReview(r._id)}>
                                        ✅ Approve
                                    </button>
                                    <button className="btn btn-ghost" style={{ padding: '0.4rem 1.2rem', fontSize: '0.85rem', borderColor: 'var(--red)', color: 'var(--red)' }} onClick={() => deleteReview(r._id)}>
                                        🗑 Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

