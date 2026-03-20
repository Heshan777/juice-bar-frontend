// client/src/components/Hero.jsx
// Scroll-driven 131-frame canvas animation — ported from script.js

import { useEffect, useRef } from 'react';

const FRAME_START = 62;
const FRAME_END = 192;
const TOTAL_FRAMES = FRAME_END - FRAME_START + 1; // 131 frames
// Vite serves the parent-level frames folder via the alias configured in vite.config.js
const FRAMES_BASE = '/frames/';

const padNum = (n) => String(n).padStart(5, '0');
const imgPath = (index) => `${FRAMES_BASE}${padNum(FRAME_START + index)}.png`;

export default function Hero() {
    const canvasRef = useRef(null);
    const heroRef = useRef(null);
    const contentRef = useRef(null);
    const scrollHintRef = useRef(null);
    const images = useRef([]);
    const currentFrame = useRef(0);

    const scrollToSection = (id) => (e) => {
        e.preventDefault();
        const target = document.getElementById(id);
        if (!target) return;

        const navbar = document.getElementById('navbar');
        const offset = (navbar?.offsetHeight || 0) + 12;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;

        window.scrollTo({ top, behavior: 'smooth' });
        if (window.location.hash !== `#${id}`) {
            window.history.replaceState(null, '', `#${id}`);
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const hero = heroRef.current;
        const content = contentRef.current;
        const hint = scrollHintRef.current;

        // Resize canvas
        function resizeCanvas() {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
            drawFrame(currentFrame.current);
        }

        // Draw a frame centered & contained, then mask the corner watermark
        function drawFrame(index) {
            const img = images.current[index];
            if (!img || !img.complete) return;
            const cw = canvas.width, ch = canvas.height;
            const iw = img.naturalWidth, ih = img.naturalHeight;
            const ratio = Math.min(cw / iw, ch / ih);
            const dw = iw * ratio, dh = ih * ratio;
            ctx.clearRect(0, 0, cw, ch);
            ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);

            // ── Cinematic corner vignette (also masks bottom-right watermark) ──
            // Bottom-right vignette
            const brGrad = ctx.createRadialGradient(cw, ch, 0, cw, ch, cw * 0.35);
            brGrad.addColorStop(0, 'rgba(0,0,0,0.88)');
            brGrad.addColorStop(0.35, 'rgba(0,0,0,0.45)');
            brGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = brGrad;
            ctx.fillRect(cw * 0.55, ch * 0.65, cw * 0.45, ch * 0.35);

            // Subtle overall edge vignette for premium cinematic feel
            const edgeGrad = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.28, cw / 2, ch / 2, ch * 0.78);
            edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
            edgeGrad.addColorStop(1, 'rgba(0,0,0,0.38)');
            ctx.fillStyle = edgeGrad;
            ctx.fillRect(0, 0, cw, ch);
        }

        // Map scroll → frame + UI fade
        function onScroll() {
            const heroH = hero.offsetHeight;
            const heroTop = hero.offsetTop;
            const scrollY = window.scrollY;
            const progress = Math.max(0, Math.min(1, (scrollY - heroTop) / (heroH - window.innerHeight)));
            const frame = Math.min(Math.round(progress * (TOTAL_FRAMES - 1)), TOTAL_FRAMES - 1);

            if (frame !== currentFrame.current) {
                currentFrame.current = frame;
                drawFrame(frame);
            }

            // Text fade logic
            if (progress < 0.08) {
                content.style.opacity = 1;
                content.style.transform = 'translateY(0)';
                hint.style.opacity = 1 - progress * 12;
            } else if (progress < 0.12) {
                const fade = 1 - (progress - 0.08) / 0.04;
                content.style.opacity = fade;
                content.style.transform = `translateY(${(1 - fade) * -30}px)`;
                hint.style.opacity = 0;
            } else if (progress > 0.85) {
                const fadeIn = (progress - 0.85) / 0.15;
                content.style.opacity = fadeIn;
                content.style.transform = `translateY(${(1 - fadeIn) * 30}px)`;
            } else {
                content.style.opacity = 0;
            }
        }

        // Preload all images
        images.current = new Array(TOTAL_FRAMES);
        let loaded = 0;
        for (let i = 0; i < TOTAL_FRAMES; i++) {
            const img = new Image();
            img.src = imgPath(i);
            img.onload = () => {
                loaded++;
                if (i === 0) drawFrame(0);
                if (loaded === TOTAL_FRAMES) onScroll();
            };
            images.current[i] = img;
        }

        resizeCanvas();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', resizeCanvas, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    return (
        <section className="hero" id="hero" ref={heroRef}>
            <div className="hero-sticky">
                <canvas ref={canvasRef} id="animCanvas" className="anim-canvas" />

                <div className="hero-content" ref={contentRef} id="heroContent">
                    <div className="hero-badge">100% Cold-Pressed</div>
                    <h1 className="hero-title">
                        Bursting With<br />
                        <span className="gradient-text">Pure Freshness</span>
                    </h1>
                    <p className="hero-subtitle">
                        Every bottle explodes with nature's finest flavours — no additives,
                        no preservatives, just life.
                    </p>
                    <div className="hero-actions">
                        <a href="/#menu" className="btn btn-primary" onClick={scrollToSection('menu')}>Explore Menu</a>
                        <a href="/#about" className="btn btn-ghost" onClick={scrollToSection('about')}>Our Story</a>
                    </div>
                </div>

                <div className="scroll-hint" ref={scrollHintRef} id="scrollHint">
                    <span>Scroll to experience</span>
                    <div className="scroll-arrow" />
                </div>

                {/* Floating brand badge — bottom-left corner */}
                <div className="hero-corner-badge" style={{ right: '7.2rem' }}>
                    <div className="hero-corner-badge-ring " />
                    <div className="hero-corner-badge-inner ">
                        <span className="hero-corner-icon">🍓</span>
                        <span className="hero-corner-text">100%<br />Natural</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
