// client/src/components/Menu.jsx
import { useState, useEffect, useRef } from 'react';
import { getProducts } from '../services/api';
import { useCart } from '../context/CartContext';
import JuiceDetailModal from './JuiceDetailModal';

const FRAMES_BASE = '/frames/';

export default function Menu({ showToast }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);
    const { addItem } = useCart();
    const sectionRef = useRef(null);

    useEffect(() => {
        getProducts()
            .then(res => setProducts(res.data.data))
            .catch(err => console.error('Failed to load products', err))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const reveals = sectionRef.current?.querySelectorAll('.reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        reveals?.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, [products]);

    const handleAdd = (e, product) => {
        e.stopPropagation(); // prevent card click from firing
        addItem({ name: product.name, price: product.price });
        setAdded(prev => ({ ...prev, [product._id]: true }));
        showToast(`${product.name} added — Rs. ${product.price.toLocaleString()}`);
        setTimeout(() => setAdded(prev => ({ ...prev, [product._id]: false })), 1800);
    };

    return (
        <>
            <section className="menu section" id="menu" ref={sectionRef}>
                <div className="container">
                    <div className="section-header reveal">
                        <span className="section-tag">Our Flavours</span>
                        <h2 className="section-title">Pick Your <em>Explosion</em></h2>
                        <p className="section-desc">
                            Every juice is cold-pressed to lock in maximum nutrients and an irresistible taste.
                        </p>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', color: 'var(--text-2)', padding: '3rem' }}>
                            Loading menu…
                        </div>
                    ) : (
                        <div className="menu-grid">
                            {products.map((p, i) => (
                                <div
                                    key={p._id}
                                    className="menu-card reveal"
                                    style={{ '--delay': `${i * 0.1}s` }}
                                    onClick={() => setSelectedProduct(p)}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`View details for ${p.name}`}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedProduct(p); }}
                                >
                                    <div className="menu-img">
                                        <img
                                            src={`${FRAMES_BASE}${p.imageFrame}`}
                                            alt={p.name}
                                            loading="lazy"
                                        />
                                        {p.tag && <span className={`menu-tag ${p.tag}`}>{p.tag === 'bestseller' ? 'Bestseller' : p.tag === 'new' ? 'New' : 'Popular'}</span>}
                                        {/* View details hint overlay */}
                                        <div className="menu-card-overlay">
                                            <span className="menu-card-overlay-text">View Details</span>
                                        </div>
                                    </div>
                                    <div className="menu-info">
                                        <h3>{p.name}</h3>
                                        <p>{p.description}</p>
                                        <div className="menu-footer">
                                            <span className="menu-price">Rs. {p.price.toLocaleString()}</span>
                                            <button
                                                className={`btn-add${added[p._id] ? ' added' : ''}`}
                                                onClick={(e) => handleAdd(e, p)}
                                                id={`addBtn_${p._id}`}
                                            >
                                                {added[p._id] ? '✓ Added' : '+ Add'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* ── Juice Detail Modal ── */}
            {selectedProduct && (
                <JuiceDetailModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    showToast={showToast}
                />
            )}
        </>
    );
}
