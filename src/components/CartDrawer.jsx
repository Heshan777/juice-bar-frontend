// client/src/components/CartDrawer.jsx
import { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ open, onClose, onCheckout }) {
    const { items, total, count, removeItem, changeQty } = useCart();
    const [pendingDelete, setPendingDelete] = useState(null); // item name awaiting confirmation

    const requestDelete = (name) => {
        setPendingDelete(name);
    };

    const confirmDelete = () => {
        if (pendingDelete) {
            removeItem(pendingDelete);
            setPendingDelete(null);
        }
    };

    const cancelDelete = () => setPendingDelete(null);

    return (
        <>
            <div className={`cart-overlay${open ? ' open' : ''}`} onClick={onClose} />
            <div className={`cart-drawer${open ? ' open' : ''}`} id="cartDrawer">
                <div className="cart-header">
                    <h2>🛒 Your Cart {count > 0 && `(${count})`}</h2>
                    <button className="cart-close" onClick={onClose} aria-label="Close cart">✕</button>
                </div>

                {items.length === 0 ? (
                    <div className="cart-empty">
                        <span>🥤</span>
                        <p>Your cart is empty</p>
                        <button className="btn btn-primary" onClick={onClose} style={{ marginTop: '0.5rem' }}>
                            Browse Menu
                        </button>
                    </div>
                ) : (
                    <div className="cart-items">
                        {items.map(item => (
                            <div key={item.name} className="cart-item">
                                {/* ── Confirmation banner (replaces normal row content) ── */}
                                {pendingDelete === item.name ? (
                                    <div className="cart-delete-confirm">
                                        <span className="cart-delete-confirm__msg">
                                            Remove <strong>{item.name}</strong>?
                                        </span>
                                        <div className="cart-delete-confirm__actions">
                                            <button
                                                className="cart-delete-cancel"
                                                onClick={cancelDelete}
                                            >
                                                Keep
                                            </button>
                                            <button
                                                className="cart-delete-ok"
                                                onClick={confirmDelete}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="cart-item-info">
                                            <div className="cart-item-name">{item.name}</div>
                                            <div className="cart-item-price">Rs. {(item.price * item.qty).toLocaleString()}</div>
                                        </div>
                                        <div className="cart-qty">
                                            <button onClick={() => changeQty(item.name, item.qty - 1)}>−</button>
                                            <span>{item.qty}</span>
                                            <button onClick={() => changeQty(item.name, item.qty + 1)}>+</button>
                                        </div>
                                        <button
                                            className="cart-remove"
                                            onClick={() => requestDelete(item.name)}
                                            aria-label={`Remove ${item.name}`}
                                        >
                                            🗑️
                                        </button>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {items.length > 0 && (
                    <div className="cart-footer">
                        <div className="cart-total">
                            <span>Total</span>
                            <strong>Rs. {total.toLocaleString()}</strong>
                        </div>
                        <button className="btn btn-primary full-width" onClick={onCheckout} id="checkoutBtn">
                            Proceed to Checkout 🍓
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
