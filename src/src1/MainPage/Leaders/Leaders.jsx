import './LeadersStyle.css'
import data from '../../data/MainPage/Leaders.json'

function getSafeWebsiteUrl(url) {
    if (!url || typeof url !== 'string') return '';
    try {
        const parsed = new URL(url.trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
    } catch {
        return '';
    }
}

function getSafeTelHref(phone) {
    if (!phone || typeof phone !== 'string') return '';
    const cleaned = phone.replace(/[^\d+]/g, '');
    return cleaned.length >= 7 ? `tel:${cleaned}` : '';
}

function Leaders() {

    const renderLeaders = () => {
        return data.map((leader) => {
            const safeWebsite = getSafeWebsiteUrl(leader.website);
            const telHref = getSafeTelHref(leader.phone);
            const cardKey = `${leader.name}-${leader.position}`;

            const cardContent = (
                <>
                    <div className="new-leader-avatar">
                        <img src={leader.img} alt={leader.name} height="100px" width="200px" loading="lazy" />
                    </div>
                    <div className="new-leader-info">
                        <div className="new-position">{leader.position}</div>
                        <h3 className="new-name">{leader.name}</h3>
                        <p className="new-business">{leader.business}</p>
                        {leader.phone && (
                            <div className="new-contact-info">
                                {telHref && !safeWebsite ? (
                                    <a href={telHref} className="new-phone">
                                        {leader.phone}
                                    </a>
                                ) : (
                                    <span className="new-phone">{leader.phone}</span>
                                )}
                            </div>
                        )}
                    </div>
                </>
            );

            if (safeWebsite) {
                return (
                    <a
                        href={safeWebsite}
                        className="new-leader-card new-premium-card"
                        key={cardKey}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {cardContent}
                    </a>
                );
            }

            return (
                <div className="new-leader-card new-premium-card" key={cardKey}>
                    {cardContent}
                </div>
            );
        });
    };

    return (
        <div className="led">
            <section id="leadership" className="leadership">
                {/* <div className="section-bg parallax-bg"></div> */}
                <div className="container">
                    <div className="section-header">
                        <div className="section-tag">Executive Committee</div>
                        <h2 className="section-title" style={{ color: 'white' }}>Guiding Excellence</h2>
                        <p className="section-subtitle">Visionary leaders driving our community towards prosperity</p>
                    </div>
                    <div className="leadership-grid">
                        {renderLeaders()}
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Leaders