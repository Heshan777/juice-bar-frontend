// client/src/components/About.jsx
import { useEffect, useRef } from 'react';

const FRAMES_BASE = '/frames/';

export default function About() {
    const sectionRef = useRef(null);

    useEffect(() => {
        // Reveal + counter animation using IntersectionObserver
        const reveals = sectionRef.current?.querySelectorAll('.reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.12 });
        reveals?.forEach(el => observer.observe(el));

        // Counter animation
        const counters = sectionRef.current?.querySelectorAll('.stat-num');
        const counterObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const sup = el.querySelector('sup');
                const suffix = sup ? sup.textContent : '';
                const raw = el.textContent.replace(suffix, '').trim();
                const target = parseFloat(raw);
                if (isNaN(target)) return;
                let start = 0;
                const duration = 1500;
                const step = (ts) => {
                    if (!start) start = ts;
                    const prog = Math.min((ts - start) / duration, 1);
                    const ease = 1 - Math.pow(1 - prog, 3);
                    el.innerHTML = Math.round(ease * target) + (suffix ? `<sup>${suffix}</sup>` : '');
                    if (prog < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
                counterObs.unobserve(el);
            });
        }, { threshold: 0.5 });
        counters?.forEach(c => counterObs.observe(c));

        return () => { observer.disconnect(); counterObs.disconnect(); };
    }, []);

    return (
        <section className="about section" id="about" ref={sectionRef}>
            <div className="container">
                <div className="about-grid">
                    <div className="about-text reveal">
                        <span className="section-tag">Our Story</span>
                        <h2 className="section-title">
                            Crafted with <br /><em>Passion &amp; Purity</em>
                        </h2>
                        <p>
                            SplashBar was born from a simple belief: what you drink should be as vibrant as
                            life itself. We source the ripest fruits from local farms, cold-press them within
                            24 hours of harvest, and bottle them fresh — so every sip is an explosion of
                            genuine flavour.
                        </p>
                        <p>No heat. No additives. No compromise.</p>
                        <div className="about-stats">
                            <div className="stat">
                                <span className="stat-num">100<sup>%</sup></span>
                                <span className="stat-label">Natural</span>
                            </div>
                            <div className="stat">
                                <span className="stat-num">48h</span>
                                <span className="stat-label">Farm to Bottle</span>
                            </div>
                            <div className="stat">
                                <span className="stat-num">20<sup>+</sup></span>
                                <span className="stat-label">Flavours</span>
                            </div>
                        </div>
                    </div>
                    <div className="about-visual reveal">
                        <div className="about-card">
                            <div className="about-img-wrap">
                                <img
                                    src={`${FRAMES_BASE}00150.png`}
                                    alt="Fresh strawberry juice explosion"
                                    loading="lazy"
                                />
                            </div>
                            <div className="about-badge-float">
                                <span>⭐ 4.9</span> Rated
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
