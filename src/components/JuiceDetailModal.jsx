// client/src/components/JuiceDetailModal.jsx
import { useEffect, useRef } from 'react';
import { useCart } from '../context/CartContext';

const FRAMES_BASE = '/frames/';

const HIGHLIGHTS = [
    { icon: '🧊', label: 'Cold-Pressed' },
    { icon: '🍃', label: 'No Sugar Added' },
    { icon: '⚡', label: 'Fresh Daily' },
    { icon: '💚', label: 'Natural Ingredients' },
];

const TAG_LABELS = {
    bestseller: { label: 'Bestseller', color: '#e8192c' },
    new: { label: 'New Arrival', color: '#22c55e' },
    popular: { label: 'Popular', color: '#f59e0b' },
};

export default function JuiceDetailModal({ product, onClose, showToast }) {
    const { addItem, items } = useCart();
    const overlayRef = useRef(null);

    // Lock body scroll when modal open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    // Close on Escape
    useEffect(() => {
        const handle = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handle);
        return () => window.removeEventListener('keydown', handle);
    }, [onClose]);

    if (!product) return null;

    const cartQty = items.find(i => i.name === product.name)?.qty || 0;
    const tagInfo = product.tag ? TAG_LABELS[product.tag] : null;
    const categoryLabel = product.category
        ? product.category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
        : 'Cold Press';

    const handleAdd = () => {
        addItem({ name: product.name, price: product.price });
        showToast(`${product.name} added — Rs. ${product.price.toLocaleString()}`);
    };

    return (
        <div
            className="jd-overlay"
            ref={overlayRef}
            onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
        >
            <div className="jd-modal">
                {/* ── Close button ── */}
                <button className="jd-close" onClick={onClose} aria-label="Close">✕</button>

                {/* ── Hero image ── */}
                <div className="jd-hero">
                    <img
                        src={`${FRAMES_BASE}${product.imageFrame}`}
                        alt={product.name}
                        className="jd-hero-img"
                    />
                    <div className="jd-hero-gradient" />

                    {/* Tag badge */}
                    {tagInfo && (
                        <span
                            className="jd-tag-badge"
                            style={{ background: tagInfo.color }}
                        >
                            {tagInfo.label}
                        </span>
                    )}

                    {/* Availability badge */}
                    <span className={`jd-avail-badge${product.available === false ? ' jd-avail-badge--no' : ''}`}>
                        {product.available === false ? '⬤ Unavailable' : '⬤ Available'}
                    </span>
                </div>

                {/* ── Info panel ── */}
                <div className="jd-body">
                    {/* Category pill */}
                    <span className="jd-category-pill">{categoryLabel}</span>

                    {/* Name */}
                    <h2 className="jd-name">{product.name}</h2>

                    {/* Price */}
                    <div className="jd-price-row">
                        <span className="jd-price">Rs. {product.price.toLocaleString()}</span>
                        {cartQty > 0 && (
                            <span className="jd-cart-qty">{cartQty} in cart</span>
                        )}
                    </div>

                    {/* Description */}
                    <p className="jd-description">{product.description}</p>

                    {/* Highlights strip */}
                    <div className="jd-highlights">
                        {HIGHLIGHTS.map(h => (
                            <div key={h.label} className="jd-highlight-chip">
                                <span className="jd-highlight-icon">{h.icon}</span>
                                <span className="jd-highlight-label">{h.label}</span>
                            </div>
                        ))}
                    </div>

                    {/* Divider */}
                    <div className="jd-divider" />

                    {/* Actions */}
                    <div className="jd-actions">
                        <button
                            className="jd-btn-add"
                            onClick={handleAdd}
                            disabled={product.available === false}
                        >
                            {product.available === false ? 'Currently Unavailable' : (
                                <>
                                    <span>🛒</span>
                                    <span>Add to Cart — Rs. {product.price.toLocaleString()}</span>
                                </>
                            )}
                        </button>
                        <button className="jd-btn-dismiss" onClick={onClose}>
                            Maybe Later
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
