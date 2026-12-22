import React, { useEffect, useMemo, useRef } from 'react';
import './HeroStyle.css';
import data from '../../data/MainPage/HeroStats.json';
import { FALLBACK_PUBLIC_STATS, usePublicStats } from '../../data/MainPage/usePublicStats';

const ADDITIONAL_VALUES = {
    chapters: 0,
    members: 0,
    verticals: 0,
    referrals: 2828,
    businessValue: 319495833,
};

function Hero() {
    const statsRef = useRef(null);
    const typewriterRef = useRef(null);
    const isAnimatedRef = useRef(false);
    const animationFrameIds = useRef([]);
    const timeoutIds = useRef([]);
    const intervalIds = useRef([]);

    const { data: apiData } = usePublicStats();

    const stats = useMemo(() => {
        if (!apiData) {
            return data.stats;
        }
        return [
            {
                name: "Chapters",
                value: Number(apiData.chaptercount || FALLBACK_PUBLIC_STATS.chaptercount) + ADDITIONAL_VALUES.chapters,
            },
            {
                name: "Members",
                value: Number(apiData.membershipcount || FALLBACK_PUBLIC_STATS.membershipcount) + ADDITIONAL_VALUES.members,
            },
            {
                name: "Verticals",
                value: Number(apiData.verticalcount || FALLBACK_PUBLIC_STATS.verticalcount) + ADDITIONAL_VALUES.verticals,
            },
            {
                name: "Referrals",
                value: Number(apiData.referralcount || 0) + ADDITIONAL_VALUES.referrals,
            },
            {
                name: "Business Value",
                value: Number(apiData.bussinessamount || 0) + ADDITIONAL_VALUES.businessValue,
            },
        ];
    }, [apiData]);

    const formatIndianNumber = (num) => {
        if (!num) return 0;
        const value = Number(num);
        if (value >= 10000000) return (value / 10000000).toFixed(1).replace(/\.0$/, '') + ' Cr+';
        if (value >= 100000) return (value / 100000).toFixed(1).replace(/\.0$/, '') + ' Lakh+';
        if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + ' K+';
        return value;
    };

    const handleRedirect = (link) => {
        if (link) window.location.href = link;
    };

    const clearRunningAnimations = () => {
        animationFrameIds.current.forEach((id) => cancelAnimationFrame(id));
        animationFrameIds.current = [];
    };

    const clearTimers = () => {
        timeoutIds.current.forEach((id) => clearTimeout(id));
        timeoutIds.current = [];
        intervalIds.current.forEach((id) => clearInterval(id));
        intervalIds.current = [];
    };

    useEffect(() => {
        const typeWriter = (element, text) => {
            let i = 0;
            element.style.width = 'auto';
            element.style.display = 'inline-block';

            const timerId = setInterval(() => {
                if (i < text.length) {
                    element.textContent += text.charAt(i);
                    i++;
                } else {
                    clearInterval(timerId);
                    const borderTimer = setTimeout(() => {
                        element.style.borderRight = 'none';
                    }, 100);
                    timeoutIds.current.push(borderTimer);
                }
            }, 30);
            intervalIds.current.push(timerId);
        };

        const setupTypewriterEffect = () => {
            const typewriterElements = document.querySelectorAll('.hero .animate-typewriter');
            typewriterElements.forEach((element, index) => {
                const text = element.getAttribute('data-text') || element.textContent;
                const delay = parseInt(element.getAttribute('data-delay'), 10) || index * 1000;

                element.textContent = '';
                element.style.width = '0';
                element.style.borderRight = '2px solid var(--warm-gold)';

                const tId = setTimeout(() => typeWriter(element, text), delay);
                timeoutIds.current.push(tId);
            });
        };

        const animateCounters = (selector) => {
            const counters = document.querySelectorAll(selector);

            counters.forEach((counter) => {
                const target = parseInt(counter.getAttribute('data-count'), 10);
                if (isNaN(target)) return;

                const startValue = parseFloat(counter.getAttribute('data-current-value')) || 0;
                if (startValue === target) {
                    counter.textContent = formatIndianNumber(target);
                    return;
                }

                const duration = 2000;
                const startTime = performance.now();

                const animate = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const easeOutQuart = 1 - Math.pow(1 - progress, 4);

                    const current = Math.floor(startValue + (target - startValue) * easeOutQuart);

                    counter.setAttribute('data-current-value', String(current));
                    counter.textContent = formatIndianNumber(current);

                    if (progress < 1) {
                        const id = requestAnimationFrame(animate);
                        animationFrameIds.current.push(id);
                    } else {
                        counter.textContent = formatIndianNumber(target);
                        counter.setAttribute('data-current-value', String(target));
                    }
                };

                const id = requestAnimationFrame(animate);
                animationFrameIds.current.push(id);
            });
        };

        if (isAnimatedRef.current) {
            clearRunningAnimations();
            const rafId = requestAnimationFrame(() => animateCounters('.hero .stat-number'));
            animationFrameIds.current.push(rafId);
        }

        const currentStatsEl = statsRef.current;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !isAnimatedRef.current) {
                        isAnimatedRef.current = true;
                        const t1 = setTimeout(setupTypewriterEffect, 500);
                        clearRunningAnimations();
                        const t2 = setTimeout(() => animateCounters('.hero .stat-number'), 20);
                        timeoutIds.current.push(t1, t2);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
        );

        if (currentStatsEl) observer.observe(currentStatsEl);

        return () => {
            if (currentStatsEl) observer.unobserve(currentStatsEl);
            clearRunningAnimations();
            clearTimers();
        };
    }, [stats]);

    return (
        <section id="home" className="hero" style={{ marginTop: '-40px' }}>
            <div className="hero-bg">
                <div className="hero-particles"></div>
                <div className="hero-shapes">
                    <div className="shape shape1"></div>
                    <div className="shape shape2"></div>
                    <div className="shape shape3"></div>
                </div>
            </div>
            <div className="container">
                <div className="hero-content">
                    <h1 className="hero-title" ref={typewriterRef}>
                        <span className="title-line animate-typewriter" data-text="Sengunthar in Business">
                            Sengunthar in Business
                        </span>
                    </h1>
                    <p className="hero-tagline animate-fade-up" data-delay="2000">
                        Empowering Business Excellence Through Unity
                    </p>
                    <p className="hero-description animate-fade-up" data-delay="2500">
                        Building a strong network of successful entrepreneurs and business leaders within the Sengunthar community across diverse industries
                    </p>
                    <div className="hero-image-section">
                        <a href="https://www.facebook.com/VoiceOfSengunthar" target="_blank" rel="noopener noreferrer">
                            <img src="assets/nandhagopal.webp" alt="Founder" className="founder-image" />
                        </a>
                    </div>
                    <div className="hero-actions animate-fade-up" data-delay="3000">
                        {data.buttons.map((button) => (
                            <button
                                type="button"
                                key={button.name}
                                className={`btn btn-${button.type}`}
                                onClick={() => handleRedirect(button.link)}
                            >
                                <span>{button.name}</span>
                                <div className="btn-glow">{button.content}</div>
                            </button>
                        ))}
                    </div>
                    <div className="hero-stats animate-fade-up" data-delay="3500" ref={statsRef}>
                        {stats.map((stat) => (
                            <div key={stat.name} className="stat-item">
                                <span
                                    className="stat-number"
                                    data-count={stat.value}
                                    data-current-value="0"
                                >
                                    0
                                </span>
                                <span className="stat-label">{stat.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;
