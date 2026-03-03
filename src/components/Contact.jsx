// client/src/components/Contact.jsx
import { useRef, useState, useEffect } from 'react';
import { subscribeNewsletter } from '../services/api';

export default function Contact({ showToast }) {
    const sectionRef = useRef(null);
    const [email, setEmail] = useState('');
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', product: '', message: '' });
    const [orderSent, setOrderSent] = useState(false);

    // Reveal animation observer
    useEffect(() => {
        const reveals = sectionRef.current?.querySelectorAll('.reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        reveals?.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, []);


    const handleChange = e => setFormData(f => ({ ...f, [e.target.id]: e.target.value }));

    const handleFormSubmit = e => {
        e.preventDefault();
        setOrderSent(true);
        showToast('Message sent! We\'ll be in touch 🍓');
    };

    const handleNewsletter = async (e) => {
        e.preventDefault();
        try {
            const res = await subscribeNewsletter(email);
            showToast(res.data.message);
            setEmail('');
        } catch {
            showToast('Subscription failed. Please try again.');
        }
    };

    return (
        <section className="contact section" id="contact" ref={sectionRef}>
            <div className="container">
                <div className="contact-grid">
                    <div className="contact-info reveal">
                        <span className="section-tag">Get In Touch</span>
                        <h2 className="section-title">Ready to <em>Splash?</em></h2>
                        <p>Order online, find us at our juice bar, or reach out — we'd love to hear from you.</p>
                        <div className="contact-details">
                            <div className="contact-item">
                                <span className="contact-icon">📍</span>
                                <div><strong>Location</strong><span>42 Orchard Lane, Fresh City, FC 1200</span></div>
                            </div>
                            <div className="contact-item">
                                <span className="contact-icon">🕐</span>
                                <div><strong>Hours</strong><span>Mon–Sat: 7am – 8pm &nbsp;|&nbsp; Sun: 8am – 6pm</span></div>
                            </div>
                            <div className="contact-item">
                                <span className="contact-icon">📱</span>
                                <div><strong>Phone</strong><span>+1 (800) SPLASH-1</span></div>
                            </div>
                            <div className="contact-item">
                                <span className="contact-icon">✉️</span>
                                <div><strong>Email</strong><span>hello@splashbar.com</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="contact-form-wrap reveal" id="order">
                        {orderSent ? (
                            <div className="form-success visible">
                                <div className="success-emoji">🎉</div>
                                <h3>Message Received!</h3>
                                <p>We'll get back to you within the hour. Get ready for the splash!</p>
                            </div>
                        ) : (
                            <form className="contact-form" id="contactForm" onSubmit={handleFormSubmit}>
                                <h3>Send Us a Message</h3>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label htmlFor="firstName">First Name</label>
                                        <input id="firstName" placeholder="Jane" value={formData.firstName} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="lastName">Last Name</label>
                                        <input id="lastName" placeholder="Doe" value={formData.lastName} onChange={handleChange} required />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="email">Email</label>
                                    <input type="email" id="email" placeholder="jane@example.com" value={formData.email} onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="phone">Phone</label>
                                    <input type="tel" id="phone" placeholder="+1 555 000 0000" value={formData.phone} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="message">Message</label>
                                    <textarea id="message" rows="3" placeholder="Ask us anything..." value={formData.message} onChange={handleChange} />
                                </div>
                                <button type="submit" className="btn btn-primary full-width">Send Message 🍓</button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
