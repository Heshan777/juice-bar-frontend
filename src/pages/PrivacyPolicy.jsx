// client/src/pages/PrivacyPolicy.jsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
    <div className="legal-section">
        <h2>{title}</h2>
        {children}
    </div>
);

export default function PrivacyPolicy() {
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="legal-page">
            <div className="legal-header">
                <Link to="/" className="nav-logo" style={{ marginBottom: '2rem', display: 'inline-flex' }}>
                    <span className="logo-icon">🍓</span>
                    <span className="logo-text">SplashBar</span>
                </Link>
                <span className="section-tag">Legal</span>
                <h1 className="section-title">Privacy <em>Policy</em></h1>
                <p className="section-desc">Last updated: March 2026</p>
            </div>

            <div className="legal-body">
                <Section title="1. Information We Collect">
                    <p>When you place an order or create an account, we collect:</p>
                    <ul>
                        <li><strong>Identity data:</strong> First name, last name, email address, phone number.</li>
                        <li><strong>Order data:</strong> Items ordered, delivery address, special requests.</li>
                        <li><strong>Payment data:</strong> Payments are processed by PayHere. We do not store card numbers or CVV codes on our servers.</li>
                        <li><strong>Usage data:</strong> Pages visited, actions taken (collected anonymously for analytics).</li>
                        <li><strong>Google OAuth:</strong> If you sign in with Google, we receive your name, email, and profile photo from Google's API.</li>
                    </ul>
                </Section>

                <Section title="2. How We Use Your Information">
                    <p>We use your information to:</p>
                    <ul>
                        <li>Process and fulfil your orders.</li>
                        <li>Send order confirmation and status update emails.</li>
                        <li>Provide customer support.</li>
                        <li>Send newsletter emails (only if you subscribed — you can unsubscribe at any time).</li>
                        <li>Improve our website and services.</li>
                    </ul>
                    <p>We do <strong>not</strong> sell your personal data to third parties.</p>
                </Section>

                <Section title="3. Payment Security">
                    <p>All payments are handled by <strong>PayHere</strong>, a PCI-DSS compliant payment gateway licensed in Sri Lanka. SplashBar only receives a transaction reference number — we never see or store your card details.</p>
                </Section>

                <Section title="4. Cookies">
                    <p>We use only essential cookies:</p>
                    <ul>
                        <li><strong>Authentication token:</strong> A JWT stored in localStorage to keep you signed in.</li>
                        <li><strong>Cart data:</strong> Stored in memory (React state) — cleared when you close the browser tab.</li>
                    </ul>
                    <p>We do not use tracking or advertising cookies.</p>
                </Section>

                <Section title="5. Data Retention">
                    <p>Order records are retained for 3 years for legal and accounting purposes. Account data is retained until you request deletion. You may request deletion of your account by emailing us at <a href="mailto:hello@splashbar.lk">hello@splashbar.lk</a>.</p>
                </Section>

                <Section title="6. Your Rights">
                    <p>Under applicable data protection laws, you have the right to:</p>
                    <ul>
                        <li>Access the personal data we hold about you.</li>
                        <li>Request correction of inaccurate data.</li>
                        <li>Request deletion of your data (subject to legal retention obligations).</li>
                        <li>Withdraw consent for marketing communications at any time.</li>
                    </ul>
                    <p>To exercise these rights, contact us at <a href="mailto:hello@splashbar.lk">hello@splashbar.lk</a>.</p>
                </Section>

                <Section title="7. Third-Party Services">
                    <p>We use the following third-party services:</p>
                    <ul>
                        <li><strong>PayHere</strong> — payment processing (payhere.lk)</li>
                        <li><strong>Google OAuth</strong> — optional sign-in (accounts.google.com)</li>
                        <li><strong>Google Fonts</strong> — typography (fonts.googleapis.com)</li>
                    </ul>
                </Section>

                <Section title="8. Contact">
                    <p>For any privacy-related queries, contact us:</p>
                    <ul>
                        <li>Email: <a href="mailto:hello@splashbar.lk">hello@splashbar.lk</a></li>
                        <li>Address: SplashBar, 42 Orchard Lane, Colombo 03, Sri Lanka</li>
                    </ul>
                </Section>

                <div className="legal-footer-nav">
                    <Link to="/" className="btn btn-ghost">← Back to SplashBar</Link>
                    <Link to="/terms" className="btn btn-ghost">Terms of Service →</Link>
                </div>
            </div>
        </div>
    );
}
