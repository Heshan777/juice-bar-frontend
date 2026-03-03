// client/src/components/Benefits.jsx
import { useEffect, useRef } from 'react';

const BENEFITS = [
    { icon: '🌿', title: 'No Preservatives', desc: 'Everything you drink is made the same day — naturally pure, never processed.' },
    { icon: '❄️', title: 'Cold-Pressed', desc: 'Our hydraulic press retains up to 5× more vitamins than traditional juicing.' },
    { icon: '🚜', title: 'Farm-Direct', desc: 'Partnered with 12 local organic farms to bring you the ripest produce every day.' },
    { icon: '♻️', title: 'Eco Packaging', desc: '100% glass bottles and biodegradable labels — good for you, great for the planet.' },
    { icon: '💪', title: 'Nutrient Dense', desc: 'Each bottle packs a full day\'s worth of antioxidants, vitamins, and enzymes.' },
    { icon: '🛵', title: 'Same-Day Delivery', desc: 'Order before noon and receive your fresh juice before dinner — ice-cold guaranteed.' },
];

export default function Benefits() {
    const sectionRef = useRef(null);

    useEffect(() => {
        const reveals = sectionRef.current?.querySelectorAll('.reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.1 });
        reveals?.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <section className="benefits section" id="benefits" ref={sectionRef}>
            <div className="container">
                <div className="section-header reveal">
                    <span className="section-tag">Why SplashBar</span>
                    <h2 className="section-title">Goodness You Can <em>Taste</em></h2>
                </div>
                <div className="benefits-grid">
                    {BENEFITS.map((b, i) => (
                        <div key={i} className="benefit-card reveal" style={{ '--delay': `${i * 0.15}s` }}>
                            <div className="benefit-icon">{b.icon}</div>
                            <h3>{b.title}</h3>
                            <p>{b.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
