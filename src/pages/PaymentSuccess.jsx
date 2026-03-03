// client/src/pages/PaymentSuccess.jsx — shown after PayHere redirects back on success
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { getPaymentStatus } from '../services/api';

export default function PaymentSuccess() {
    const [params] = useSearchParams();
    const orderId = params.get('order_id');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pollCount, setPollCount] = useState(0);

    useEffect(() => {
        if (!orderId) { setLoading(false); return; }

        // PayHere's notify_url webhook may arrive slightly after the redirect.
        // Poll up to 5 times (5s intervals) to wait for DB to update to 'paid'.
        let attempts = 0;
        const MAX = 5;

        const check = async () => {
            attempts++;
            try {
                const res = await getPaymentStatus(orderId);
                const { paymentStatus } = res.data.data;
                setOrder(res.data.data);
                setPollCount(attempts);
                if (paymentStatus !== 'paid' && attempts < MAX) {
                    setTimeout(check, 5000);
                } else {
                    setLoading(false);
                }
            } catch {
                setLoading(false);
            }
        };

        check();
    }, [orderId]);

    const isPaid = order?.paymentStatus === 'paid';

    return (
        <div className="payment-page">
            <div className="payment-card">
                {loading ? (
                    <>
                        <div className="payhere-spinner" />
                        <h2>Confirming your payment…</h2>
                        <p style={{ color: 'var(--text-2)', marginTop: '0.5rem' }}>
                            This takes just a moment.
                        </p>
                    </>
                ) : isPaid ? (
                    <>
                        <div className="payment-icon success">✅</div>
                        <h1>Payment Successful!</h1>
                        <p>
                            Thank you{order?.firstName ? `, ${order.firstName}` : ''}! Your order has been confirmed
                            and is being freshly prepared. You'll receive an email confirmation shortly.
                        </p>
                        {orderId && (
                            <div className="order-ref">
                                Order Reference: <strong>#{orderId.slice(-8).toUpperCase()}</strong>
                            </div>
                        )}
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {orderId && (
                                <Link to={`/track/${orderId}`} className="btn btn-primary">
                                    📦 Track Your Order
                                </Link>
                            )}
                            <Link to="/" className="btn btn-ghost" style={{ border: '1.5px solid var(--border)' }}>
                                Back to Menu 🍓
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="payment-icon pending">⏳</div>
                        <h1>Payment Received</h1>
                        <p>
                            Your payment is being processed. We'll send you a confirmation email once it's verified.
                        </p>
                        {orderId && (
                            <div className="order-ref">
                                Order Reference: <strong>#{orderId.slice(-8).toUpperCase()}</strong>
                            </div>
                        )}
                        <Link to="/" className="btn btn-primary" style={{ marginTop: '2rem', display: 'inline-flex' }}>
                            Back to Menu 🍓
                        </Link>
                    </>
                )}
            </div>
        </div>
    );
}
