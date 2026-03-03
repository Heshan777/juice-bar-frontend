// client/src/pages/PaymentCancel.jsx — shown when user cancels on PayHere page
import { Link } from 'react-router-dom';

export default function PaymentCancel() {
    return (
        <div className="payment-page">
            <div className="payment-card">
                <div className="payment-icon cancel">❌</div>
                <h1>Payment Cancelled</h1>
                <p>
                    No worries — your order was not charged. Your cart items are saved, so you can
                    try again whenever you're ready.
                </p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Link to="/#menu" className="btn btn-primary">
                        Back to Menu 🍓
                    </Link>
                    <Link to="/" className="btn btn-ghost">
                        Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
