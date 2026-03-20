// client/src/components/Testimonials.jsx — With review submission for logged-in users
import { useState, useEffect, useRef } from 'react';
import { getReviews } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StarRating from './StarRating';

let reviewsFetchInFlight = null;

// Fallback reviews for demo
const FALLBACK = [
    { _id: '1', author: 'Amara K.', role: 'Fitness Coach', rating: 5, text: '"Honestly the best juice I\'ve ever tasted. The Strawberry Burst is absolutely unreal — so fresh!"' },
    { _id: '2', author: 'Raj P.', role: 'Entrepreneur', rating: 5, text: '"SplashBar changed my morning routine. The Morning Glow has me feeling energised every single day."' },
    { _id: '3', author: 'Sofia L.', role: 'Parent', rating: 5, text: '"I order the family pack every week. My kids actually love vegetables now because of these juices!"' },
    { _id: '4', author: 'Marcus T.', role: 'Chef', rating: 5, text: '"Delivery is always on time, bottles arrive cold and the flavour is just incredible. 10/10 every time."' },
    { _id: '5', author: 'Layla M.', role: 'Yoga Instructor', rating: 5, text: '"The Berry Explosion is my new obsession. I\'ve tried every juice bar in the city — none compare."' },
    { _id: '6', author: 'Daniel G.', role: 'Nutritionist', rating: 5, text: '"Love that they use glass bottles and real fruit. You can literally taste the purity in every sip."' },
];

export default function Testimonials({ onReviewOpen }) {
    const [reviews, setReviews] = useState(FALLBACK);
    const { user } = useAuth();
    const sectionRef = useRef(null);

    useEffect(() => {
        // Reuse one promise to avoid duplicate calls from StrictMode effect replay.
        const request = reviewsFetchInFlight || getReviews();
        reviewsFetchInFlight = request;

        request
            .then(res => { if (res.data.data.length > 0) setReviews(res.data.data); })
            .catch(() => { }); // fallback silently

        request.finally(() => {
            if (reviewsFetchInFlight === request) reviewsFetchInFlight = null;
        });
    }, []);

    useEffect(() => {
        const reveals = sectionRef.current?.querySelectorAll('.reveal');
        const observer = new IntersectionObserver(
            entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
            { threshold: 0.1 }
        );
        reveals?.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const doubled = [...reviews, ...reviews];

    return (
        <section className="testimonials section" id="testimonials" ref={sectionRef}>
            <div className="container">
                <div className="section-header reveal">
                    <span className="section-tag">Happy Customers</span>
                    <h2 className="section-title">They Love the <em>Splash</em></h2>
                </div>
            </div>

            <div className="testimonials-track">
                <div className="testimonials-inner">
                    {doubled.map((r, i) => (
                        <div key={`${r._id}-${i}`} className="testimonial-card">
                            {r.rating > 0 && (
                                <div style={{ marginBottom: '0.5rem' }}>
                                    <StarRating value={r.rating} size="0.95rem" />
                                </div>
                            )}
                            <p>{r.text}</p>
                            <div className="testi-author">
                                {r.avatar
                                    ? <img src={r.avatar} alt={r.author} className="testi-avatar" style={{ borderRadius: '50%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
                                    : <div className="testi-avatar">{r.author.charAt(0)}</div>
                                }
                                <div>
                                    <strong>{r.author}</strong>
                                    <span>{r.role}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Write a review CTA */}
            <div className="container">
                <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                    {user ? (
                        <button className="btn btn-primary" onClick={onReviewOpen} id="writeReviewBtn">
                            ✏️ Write a Review
                        </button>
                    ) : (
                        <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
                            <em>Sign in to share your SplashBar experience.</em>
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
