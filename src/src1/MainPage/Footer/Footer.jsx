import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, X, ChevronRight, Facebook, Instagram, Youtube } from 'lucide-react';
import { FALLBACK_PUBLIC_STATS, usePublicStats } from '../../data/MainPage/usePublicStats';
import './FooterStyle.css';

const socialData = [
    { name: "Facebook", link: "https://www.facebook.com/profile.php?id=61584546941155&sk=reels_tab", icon: <Facebook size={20} /> },
    { name: "Instagram", link: "https://www.instagram.com/sengunthar_in_business/", icon: <Instagram size={20} /> },
    { name: "YouTube", link: "#", icon: <Youtube size={20} /> }
];

const MockHeaderLinks = ({ isMember }) => (
    <>
        <a href="#home" className="footer-link"><ChevronRight size={14} /> Home</a>
        <a href="#about" className="footer-link"><ChevronRight size={14} /> About Us</a>
        <a href="/public-members" className="footer-link"><ChevronRight size={14} /> Members Directory</a>
        <a href="/album" className="footer-link"><ChevronRight size={14} /> Events</a>
        {isMember && <a href="/dashboard" className="footer-link"><ChevronRight size={14} /> Member Portal</a>}
    </>
);

function Footer({ ismember = false }) {
    const [isIsoOpen, setIsoOpen] = useState(false);
    const { data: apiStats } = usePublicStats();

    const stats = {
        members: Number(apiStats?.membershipcount) || FALLBACK_PUBLIC_STATS.membershipcount,
        verticals: Number(apiStats?.verticalcount) || FALLBACK_PUBLIC_STATS.verticalcount,
        chapters: Number(apiStats?.chaptercount) || FALLBACK_PUBLIC_STATS.chaptercount,
    };

    useEffect(() => {
        if (!isIsoOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setIsoOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isIsoOpen]);

    const currentYear = new Date().getFullYear();

    return (
        <div className="fot">
            {isIsoOpen && (
                <div className="iso-modal-overlay" onClick={() => setIsoOpen(false)}>
                    <div className="iso-modal-content" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            className="iso-close-btn"
                            aria-label="Close ISO certificate"
                            onClick={() => setIsoOpen(false)}
                        >
                            <X size={24} />
                        </button>
                        <div className="iso-modal-body">
                            <h3>ISO 9001:2015 Certified</h3>
                            <p>Certificate Number: SIB-2025-XX</p>
                            <div className="iso-certificate-placeholder">
                                <img
                                    src="/sibiso2.jpg"
                                    alt="ISO Certificate View"
                                    loading="lazy"
                                />
                            </div>
                            <p className="iso-desc">Recognized for excellence in business community management and operational standards.</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="member">
                <footer className="footer">
                    <div className="footer-bg"></div>
                    <div className="container">
                        <div className="footer-content">
                            <div className="footer-section brand-section">
                                <div className="brand-header">
                                    <div className="logo-group">
                                        <div className="logo-container">
                                            <div className="logo-placeholder">
                                                <img
                                                    src="/logo.webp"
                                                    alt="SIB Logo"
                                                    className="logo-image"
                                                    loading="lazy"
                                                    onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerText = 'SIB'; }}
                                                />
                                            </div>
                                        </div>

                                        <div className="brand-divider"></div>

                                        <button
                                            type="button"
                                            className="iso-badge"
                                            onClick={() => setIsoOpen(true)}
                                            title="View ISO Certificate"
                                        >
                                            <img
                                                src="/sibiso.png"
                                                alt="ISO Certified"
                                                loading="lazy"
                                            />
                                            <span className="iso-badge-text">ISO 9001<br />Certified</span>
                                        </button>
                                    </div>

                                    <div className="brand-text">
                                        <h4>Sengunthar in Business</h4>
                                        <p className="tagline">Empowering Business Excellence Through Unity</p>
                                    </div>
                                </div>

                                <p className="about-text">
                                    A premier business community fostering growth, collaboration, and cultural heritage.
                                </p>

                                <div className="social-links">
                                    {socialData.map((social) => (
                                        social.link && social.link !== "#" ? (
                                            <a
                                                href={social.link}
                                                className="social-link"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                key={social.name}
                                                aria-label={social.name}
                                            >
                                                <span className="social-icon">{social.icon}</span>
                                            </a>
                                        ) : null
                                    ))}
                                </div>
                            </div>

                            <div className="footer-section links-section">
                                <h4>Quick Links</h4>
                                <div className="footer-links">
                                    <MockHeaderLinks isMember={ismember} />
                                </div>
                            </div>

                            <div className="footer-section contact-section">
                                <h4>Contact Us</h4>
                                <div className="contact-info">
                                    <div className="contact-item">
                                        <MapPin size={18} className="contact-icon" />
                                        <p>Erode, Tamil Nadu</p>
                                    </div>
                                    <div className="contact-item">
                                        <Phone size={18} className="contact-icon" />
                                        <a href="tel:+919842761144">+91 9842761144</a>
                                    </div>
                                    <div className="contact-item">
                                        <Mail size={18} className="contact-icon" />
                                        <a href="mailto:senguntharinbusinesserode@gmail.com">senguntharinbusinesserode@gmail.com</a>
                                    </div>
                                </div>

                                <div className="stats-grid">
                                    <div className="stat-box">
                                        <span className="stat-num">{stats.members}+</span>
                                        <span className="stat-label">Members</span>
                                    </div>
                                    <div className="stat-box">
                                        <span className="stat-num">{stats.verticals}</span>
                                        <span className="stat-label">Verticals</span>
                                    </div>
                                    <div className="stat-box">
                                        <span className="stat-num">{stats.chapters}+</span>
                                        <span className="stat-label">Chapters</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="footer-bottom">
                            <div className="footer-divider"></div>
                            <div className="bottom-content">
                                <p>&copy; {currentYear} Sengunthar in Business (SIB). All rights reserved.
                                    <br />ISO 9001:2015 Certified</p>
                                <div className="legal-links">
                                    <a href="/privacy-policy">Privacy Policy</a>
                                    <span>•</span>
                                    <a href="/privacy-policy">Terms of Service</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default Footer;
