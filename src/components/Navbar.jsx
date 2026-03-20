// client/src/components/Navbar.jsx — With user dropdown (My Orders, Admin, Sign Out)
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onCartOpen, onAuthOpen, onOrdersOpen, onOrderOpen, onProfileOpen }) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const { count } = useCart();
    const { user, logout } = useAuth();
    const dropdownRef = useRef(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close dropdown on outside click
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleNavClick = () => setMenuOpen(false);

    return (
        <nav className={`navbar${scrolled ? ' scrolled' : ''}`} id="navbar">
            <div className="nav-container">
                <a href="/#hero" className="nav-logo">
                    <span className="logo-icon">🍓</span>
                    <span className="logo-text">SplashBar</span>
                </a>

                <ul className={`nav-links${menuOpen ? ' open' : ''}`}>
                    <li><a href="/#about" onClick={handleNavClick}>About</a></li>
                    <li><a href="/#menu" onClick={handleNavClick}>Menu</a></li>
                    <li><a href="/#benefits" onClick={handleNavClick}>Why Us</a></li>
                    <li><a href="/#testimonials" onClick={handleNavClick}>Reviews</a></li>
                    <li><a href="/#contact" onClick={handleNavClick}>Contact</a></li>
                </ul>

                {/* Cart button */}
                <button className="nav-cart-btn" onClick={onCartOpen} id="navCartBtn" aria-label="Open cart">
                    🛒
                    {count > 0 && <span className="nav-cart-count">{count}</span>}
                </button>

                {/* Auth — dropdown when signed in */}
                {user ? (
                    <div className="nav-user-dropdown" ref={dropdownRef}>
                        <button
                            className="nav-auth-btn"
                            onClick={() => setDropdownOpen(v => !v)}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                            id="navUserBtn"
                        >
                            {user.avatar && (
                                <img src={user.avatar} alt={user.name} className="nav-avatar" referrerPolicy="no-referrer" />
                            )}
                            {user.name.split(' ')[0]}
                            <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>▾</span>
                        </button>
                        {dropdownOpen && (
                            <div className="nav-dropdown">
                                <button className="nav-dropdown-item" onClick={() => { onProfileOpen(); setDropdownOpen(false); }} id="myProfileBtn">
                                    👤 My Profile
                                </button>
                                <button className="nav-dropdown-item" onClick={() => { onOrdersOpen(); setDropdownOpen(false); }} id="myOrdersBtn">
                                    📦 My Orders
                                </button>
                                {user.role === 'admin' && (
                                    <Link to="/admin" className="nav-dropdown-item" onClick={() => setDropdownOpen(false)} id="adminBtn">
                                        ⚙️ Admin Dashboard
                                    </Link>
                                )}
                                <div className="nav-dropdown-divider" />
                                <button className="nav-dropdown-item danger" onClick={logout} id="signOutBtn">
                                    🚪 Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <button className="nav-auth-btn" onClick={onAuthOpen} id="navSignInBtn">
                        Sign in
                    </button>
                )}

                <button className="nav-cta" onClick={onOrderOpen} id="navOrderBtn">Order Now</button>

                <button
                    className="nav-toggle"
                    id="navToggle"
                    aria-label="Toggle navigation"
                    onClick={() => setMenuOpen(v => !v)}
                >
                    <span /><span /><span />
                </button>
            </div>
        </nav>
    );
}
