// client/src/pages/TermsOfService.jsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
    <div className="legal-section">
        <h2>{title}</h2>
        {children}
    </div>
);

export default function TermsOfService() {
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <div className="legal-page">
            <div className="legal-header">
                <Link to="/" className="nav-logo" style={{ marginBottom: '2rem', display: 'inline-flex' }}>
                    <span className="logo-icon">🍓</span>
                    <span className="logo-text">SplashBar</span>
                </Link>
                <span className="section-tag">Legal</span>
                <h1 className="section-title">Terms of <em>Service</em></h1>
                <p className="section-desc">Last updated: March 2026</p>
            </div>

            <div className="legal-body">
                <Section title="1. Acceptance of Terms">
                    <p>By accessing our website or placing an order, you agree to be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
                </Section>

                <Section title="2. Ordering">
                    <ul>
                        <li>Orders are confirmed only after successful payment via PayHere.</li>
                        <li>We reserve the right to cancel any order if a product becomes unavailable or if there is an error in pricing.</li>
                        <li>You must provide accurate delivery and contact information. We are not responsible for failed deliveries due to incorrect information.</li>
                        <li>Minimum order values may apply for delivery.</li>
                    </ul>
                </Section>

                <Section title="3. Pricing & Payment">
                    <ul>
                        <li>All prices are in Sri Lankan Rupees (LKR) and include applicable taxes.</li>
                        <li>Delivery fees are calculated based on your location and displayed before checkout.</li>
                        <li>Payment is processed securely by <strong>PayHere</strong>. We accept Visa, MasterCard, AMEX, and local bank cards.</li>
                        <li>Prices may change without prior notice, but orders already placed will be honoured at the quoted price.</li>
                    </ul>
                </Section>

                <Section title="4. Delivery">
                    <ul>
                        <li>We deliver within the zones shown on our delivery checker. If your area is outside our zones, please contact us directly.</li>
                        <li>Estimated delivery times are indicative and not guaranteed. Delays may occur due to traffic, weather, or high demand.</li>
                        <li>Someone must be present at the delivery address to receive the order.</li>
                    </ul>
                </Section>

                <Section title="5. Cancellations & Refunds">
                    <ul>
                        <li>Orders may only be cancelled within <strong>10 minutes</strong> of placing them. After preparation has begun, cancellations are not possible.</li>
                        <li>If your order arrives in unsatisfactory condition, contact us within 30 minutes with a photo for a full refund or replacement.</li>
                        <li>Refunds are processed back to your original payment method within 5–10 business days.</li>
                    </ul>
                </Section>

                <Section title="6. Product Information">
                    <ul>
                        <li>Our juices are cold-pressed daily from fresh produce. Slight variation in colour and taste may occur based on seasonal produce.</li>
                        <li>All products are free from artificial preservatives and additives unless explicitly stated.</li>
                        <li>Allergen information is available on request. Please contact us if you have specific dietary needs.</li>
                    </ul>
                </Section>

                <Section title="7. User Accounts">
                    <ul>
                        <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                        <li>You must not share your account or use another person's account without permission.</li>
                        <li>We reserve the right to suspend or delete accounts that violate these terms.</li>
                    </ul>
                </Section>

                <Section title="8. Intellectual Property">
                    <p>All website content, branding, images, and design are owned by SplashBar. You may not reproduce or redistribute any content without prior written permission.</p>
                </Section>

                <Section title="9. Limitation of Liability">
                    <p>SplashBar is not liable for any indirect or consequential loss arising from the use of our website or services. Our liability is limited to the value of the order in question.</p>
                </Section>

                <Section title="10. Governing Law">
                    <p>These terms are governed by the laws of Sri Lanka. Any disputes shall be subject to the exclusive jurisdiction of the courts of Sri Lanka.</p>
                </Section>

                <Section title="11. Contact">
                    <p>For questions about these terms, contact us at <a href="mailto:hello@splashbar.lk">hello@splashbar.lk</a>.</p>
                </Section>

                <div className="legal-footer-nav">
                    <Link to="/" className="btn btn-ghost">← Back to SplashBar</Link>
                    <Link to="/privacy" className="btn btn-ghost">Privacy Policy →</Link>
                </div>
            </div>
        </div>
    );
}
