// client/src/components/OrderModal.jsx — Three-step checkout: delivery → details → PayHere
import { useState, useRef, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder, generatePayHereHash, extractApiErrorMessage } from '../services/api';
import DeliveryChecker from './DeliveryChecker';

// Auto-submits a hidden form to PayHere's checkout URL
function PayHereForm({ payhere, formRef }) {
    return (
        <form
            ref={formRef}
            method="POST"
            action={payhere.checkout_url}
            style={{ display: 'none' }}
        >
            <input type="hidden" name="merchant_id" value={payhere.merchant_id} />
            <input type="hidden" name="return_url" value={payhere.return_url} />
            <input type="hidden" name="cancel_url" value={payhere.cancel_url} />
            <input type="hidden" name="notify_url" value={payhere.notify_url} />
            <input type="hidden" name="order_id" value={payhere.order_id} />
            <input type="hidden" name="items" value={payhere.items} />
            <input type="hidden" name="currency" value={payhere.currency} />
            <input type="hidden" name="amount" value={payhere.amount} />
            <input type="hidden" name="first_name" value={payhere.first_name} />
            <input type="hidden" name="last_name" value={payhere.last_name} />
            <input type="hidden" name="email" value={payhere.email} />
            <input type="hidden" name="phone" value={payhere.phone} />
            <input type="hidden" name="address" value={payhere.address} />
            <input type="hidden" name="city" value={payhere.city} />
            <input type="hidden" name="country" value={payhere.country} />
            <input type="hidden" name="hash" value={payhere.hash} />
        </form>
    );
}

export default function OrderModal({ open, onClose }) {
    const { items, total, clearCart } = useCart();
    const { user } = useAuth();

    // ── state ──────────────────────────────────────────────────────────────
    const [step, setStep] = useState('delivery'); // 'delivery' | 'form' | 'redirecting'
    const [delivery, setDelivery] = useState(null); // result from DeliveryChecker
    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', address: '', specialRequests: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [payhere, setPayhere] = useState(null);
    const formRef = useRef(null);

    // Pre-fill user details
    useEffect(() => {
        if (open && user) {
            const [firstName = '', ...rest] = user.name.split(' ');
            setForm(f => ({
                ...f,
                firstName: f.firstName || firstName,
                lastName: f.lastName || rest.join(' '),
                email: f.email || user.email,
                phone: f.phone || user.phone || '',
            }));
        }
    }, [open, user]);

    // When modal re-opens, reset to delivery step
    useEffect(() => {
        if (open) { setStep('delivery'); setError(''); }
    }, [open]);

    const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    // Delivery confirmed → pre-fill address + move to form step
    const onDeliveryConfirmed = (deliveryData) => {
        setDelivery(deliveryData);
        setForm(f => ({ ...f, address: deliveryData.address }));
        setStep('form');
    };

    // Pickup → skip delivery check
    const onPickup = () => {
        setDelivery({ type: 'pickup', fee: 0, eta: 0 });
        setStep('form');
    };

    // Submit order
    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const orderPayload = {
                ...form,
                items: items.map(i => ({ name: i.name, price: i.price, qty: i.qty })),
                total: total + (delivery?.fee || 0),
                // delivery metadata
                deliveryAddress: delivery?.address || form.address || '',
                deliveryLat: delivery?.lat || null,
                deliveryLng: delivery?.lng || null,
                deliveryZone: delivery?.zone || '',
                deliveryZoneName: delivery?.zoneName || '',
                deliveryFee: delivery?.fee || 0,
                deliveryEta: delivery?.eta || null,
                deliveryType: delivery?.type === 'pickup' ? 'pickup' : 'delivery',
            };

            const orderRes = await createOrder(orderPayload);
            const orderId = orderRes.data.data._id;
            const hashRes = await generatePayHereHash(orderId);
            const ph = hashRes.data.data;
            setPayhere(ph);
            clearCart();
            setStep('redirecting');
            setTimeout(() => { if (formRef.current) formRef.current.submit(); }, 1500);
        } catch (err) {
            setError(extractApiErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        onClose();
        setTimeout(() => { setStep('delivery'); setPayhere(null); setError(''); setDelivery(null); }, 400);
    };

    // Compute total including delivery fee
    const grandTotal = total + (delivery?.fee || 0);

    return (
        <div
            className={`modal-overlay${open ? ' open' : ''}`}
            onClick={e => { if (e.target === e.currentTarget && step !== 'redirecting') handleClose(); }}
        >
            <div className={`modal${step === 'delivery' ? ' modal--wide' : ''}`}>
                {payhere && <PayHereForm payhere={payhere} formRef={formRef} />}

                {/* ── Header ──────────────────────────────────────────── */}
                <div className="modal-header">
                    <div className="om-step-header">
                        {/* Step breadcrumbs */}
                        <div className="om-steps">
                            <span className={`om-step${step === 'delivery' ? ' om-step--active' : (step === 'form' || step === 'redirecting') ? ' om-step--done' : ''}`}>
                                <span className="om-step__num">1</span> Delivery
                            </span>
                            <span className="om-step__sep">›</span>
                            <span className={`om-step${step === 'form' ? ' om-step--active' : step === 'redirecting' ? ' om-step--done' : ''}`}>
                                <span className="om-step__num">2</span> Details
                            </span>
                            <span className="om-step__sep">›</span>
                            <span className={`om-step${step === 'redirecting' ? ' om-step--active' : ''}`}>
                                <span className="om-step__num">3</span> Payment
                            </span>
                        </div>
                    </div>
                    {step !== 'redirecting' && (
                        <button className="cart-close" onClick={handleClose} aria-label="Close">✕</button>
                    )}
                </div>

                {/* ── Step 1: Delivery Check ───────────────────────── */}
                {step === 'delivery' && (
                    <DeliveryChecker
                        onConfirm={onDeliveryConfirmed}
                        onPickup={onPickup}
                    />
                )}

                {/* ── Step 3: Redirecting to PayHere ───────────────── */}
                {step === 'redirecting' && (
                    <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                        <div className="payhere-spinner" />
                        <h3 style={{ marginTop: '1.5rem', marginBottom: '0.75rem' }}>Redirecting to PayHere…</h3>
                        <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
                            You'll be taken to the secure PayHere payment page in just a moment.
                        </p>
                        <div className="payhere-logo-row">
                            <img
                                src="https://www.payhere.lk/downloads/images/payhere_long_banner.png"
                                alt="PayHere"
                                style={{ height: '32px', opacity: 0.8, marginTop: '1.5rem' }}
                                onError={e => e.target.style.display = 'none'}
                            />
                        </div>
                        <p style={{ color: 'var(--text-3)', fontSize: '0.78rem', marginTop: '1rem' }}>
                            🔒 Payments are secured by PayHere
                        </p>
                    </div>
                )}

                {/* ── Step 2: Order Details Form ───────────────────── */}
                {step === 'form' && (
                    <>
                        {/* Delivery summary strip */}
                        {delivery && (
                            <div className="om-delivery-strip">
                                {delivery.type === 'pickup' ? (
                                    <><span>🏪</span> <strong>Pickup</strong> from our Colombo store</>
                                ) : (
                                    <>
                                        <span>🚚</span>
                                        <strong>Delivery</strong> to {delivery.address?.split(',')[0]}
                                        <span className="om-delivery-strip__pills">
                                            <span>~{delivery.eta} min</span>
                                            {delivery.fee > 0
                                                ? <span>Rs. {delivery.fee} fee</span>
                                                : <span className="om-free">Free</span>}
                                        </span>
                                    </>
                                )}
                                <button type="button" className="om-change-delivery" onClick={() => setStep('delivery')}>
                                    Change
                                </button>
                            </div>
                        )}

                        {/* Order summary */}
                        <div style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '1rem', marginBottom: '1.2rem' }}>
                            {items.map(i => (
                                <div key={i.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                                    <span>{i.name} ×{i.qty}</span>
                                    <span style={{ color: 'var(--red)' }}>Rs. {(i.price * i.qty).toLocaleString()}</span>
                                </div>
                            ))}
                            {delivery?.fee > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.4rem', color: 'var(--text-2)' }}>
                                    <span>Delivery fee</span>
                                    <span>Rs. {delivery.fee.toLocaleString()}</span>
                                </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.6rem', marginTop: '0.4rem' }}>
                                <span>Total</span>
                                <span style={{ color: 'var(--red)' }}>Rs. {grandTotal.toLocaleString()}</span>
                            </div>
                        </div>

                        {error && (
                            <div style={{ color: 'var(--red)', marginBottom: '1rem', fontSize: '0.88rem' }}>{error}</div>
                        )}

                        <form onSubmit={submit} id="orderForm">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name</label>
                                    <input name="firstName" placeholder="Jane" value={form.firstName} onChange={handle} required />
                                </div>
                                <div className="form-group">
                                    <label>Last Name</label>
                                    <input name="lastName" placeholder="Doe" value={form.lastName} onChange={handle} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" name="email" placeholder="jane@example.com" value={form.email} onChange={handle} required />
                            </div>
                            <div className="form-group">
                                <label>Phone</label>
                                <input type="tel" name="phone" placeholder="0771234567" value={form.phone} onChange={handle} required />
                            </div>
                            {delivery?.type !== 'pickup' && (
                                <div className="form-group">
                                    <label>Delivery Address</label>
                                    <input name="address" placeholder="Full delivery address" value={form.address} onChange={handle} required />
                                </div>
                            )}
                            <div className="form-group">
                                <label>Special Requests</label>
                                <textarea name="specialRequests" rows="2" placeholder="E.g. extra ginger, no ice..." value={form.specialRequests} onChange={handle} />
                            </div>
                            <button type="submit" className="btn btn-primary full-width" disabled={loading} id="submitOrderBtn">
                                {loading ? 'Preparing payment…' : (
                                    <>
                                        <span>Pay Rs. {grandTotal.toLocaleString()} with PayHere</span>
                                        <span style={{ fontSize: '1rem' }}>🔒</span>
                                    </>
                                )}
                            </button>
                            <p className="payhere-secure-note">🔒 Secured by PayHere · Visa, MasterCard, AMEX accepted</p>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}
