// client/src/components/Menu.jsx
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { getProducts, extractApiErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext';
import JuiceDetailModal from './JuiceDetailModal';

const FRAMES_BASE = '/frames/';

export default function Menu({ showToast }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [added, setAdded] = useState({});
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [query, setQuery] = useState('');
    const [tag, setTag] = useState('all');
    const [sortBy, setSortBy] = useState('featured');
    const { addItem } = useCart();
    const sectionRef = useRef(null);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await getProducts();
            setProducts(res.data.data || []);
        } catch (err) {
            setError(extractApiErrorMessage(err, 'Unable to load our menu right now.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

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

    const visibleProducts = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const filtered = products.filter((product) => {
            const matchesTag = tag === 'all' ? true : (product.tag || '').toLowerCase() === tag;
            const matchesQuery = !normalizedQuery
                ? true
                : `${product.name} ${product.description}`.toLowerCase().includes(normalizedQuery);
            return matchesTag && matchesQuery;
        });

        if (sortBy === 'price-asc') {
            return [...filtered].sort((a, b) => a.price - b.price);
        }
        if (sortBy === 'price-desc') {
            return [...filtered].sort((a, b) => b.price - a.price);
        }
        if (sortBy === 'name') {
            return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        }
        return filtered;
    }, [products, query, sortBy, tag]);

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

                    <div className="menu-controls reveal">
                        <div className="menu-search-wrap">
                            <input
                                type="search"
                                className="menu-search"
                                placeholder="Search flavors, fruits, or ingredients..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                aria-label="Search menu items"
                            />
                        </div>
                        <div className="menu-filter-row">
                            <select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by tag">
                                <option value="all">All tags</option>
                                <option value="bestseller">Bestseller</option>
                                <option value="new">New</option>
                                <option value="popular">Popular</option>
                            </select>
                            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort products">
                                <option value="featured">Featured</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="name">Name: A to Z</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="menu-grid">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div key={i} className="menu-card menu-card--skeleton">
                                    <div className="skeleton skeleton--img" />
                                    <div className="menu-info">
                                        <div className="skeleton skeleton--title" />
                                        <div className="skeleton skeleton--text" />
                                        <div className="skeleton skeleton--text short" />
                                        <div className="menu-footer">
                                            <div className="skeleton skeleton--price" />
                                            <div className="skeleton skeleton--btn" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="menu-state">
                            <h3>Could not load menu</h3>
                            <p>{error}</p>
                            <button className="btn btn-primary" onClick={loadProducts}>Try Again</button>
                        </div>
                    ) : visibleProducts.length === 0 ? (
                        <div className="menu-state">
                            <h3>No juices found</h3>
                            <p>Try a different keyword or reset your filters.</p>
                            <button
                                className="btn btn-ghost"
                                onClick={() => {
                                    setQuery('');
                                    setTag('all');
                                    setSortBy('featured');
                                }}
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="menu-grid">
                            {visibleProducts.map((p, i) => (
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
