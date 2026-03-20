// client/src/components/BackToTop.jsx — Floating back-to-top button
import { useState, useEffect } from 'react';

export default function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 400);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    return (
        <button
            className={`back-to-top${visible ? ' back-to-top--visible' : ''}`}
            onClick={scrollTop}
            aria-label="Back to top"
            title="Back to top"
        >
            ↑
        </button>
    );
}
