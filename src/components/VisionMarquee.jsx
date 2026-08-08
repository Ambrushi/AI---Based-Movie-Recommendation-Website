import React from 'react';
import { Container } from 'react-bootstrap';

const VisionMarquee = () => {
  const items = [
    { emoji: '🎯', title: 'OUR PURPOSE', text: 'To empower cinema lovers with real-time global streaming insights & AI movie discoveries.' },
    { emoji: '🌟', title: 'OUR VISION', text: 'Bridging fans to world-class entertainment across Hollywood, Bollywood, Anime & South Cinema.' },
    { emoji: '⚡', title: 'SMART DISCOVERY', text: 'Instant OTT availability, personalized watchlists & intelligent recommendation engines.' },
    { emoji: '🌍', title: 'GLOBAL REACH', text: 'Bringing seamless Indian and international movie tracking under one premium platform.' },
    {
      emoji: 'smiley face', title: 'OUR VALUES', text: 'To empower cinema lovers with real-time global streaming insights & AI movie discoveries.'
    }
  ];

  return (
    <Container className="mb-4">
      <div
        className="marquee-container py-2.5 px-3 rounded-pill"
        style={{
          background: 'linear-gradient(90deg, rgba(139,92,246,0.15) 0%, rgba(6,182,212,0.15) 100%)',
          border: '1px solid rgba(139,92,246,0.3)',
          overflow: 'hidden',
          boxShadow: '0 8px 25px rgba(0,0,0,0.15), inset 0 0 15px rgba(139,92,246,0.1)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)'
        }}
      >
        <marquee
          behavior="scroll"
          direction="left"
          scrollamount="6"
          onMouseOver={(e) => e.currentTarget.stop()}
          onMouseOut={(e) => e.currentTarget.start()}
        >
          <div className="d-flex align-items-center gap-5">
            {items.concat(items).map((item, index) => (
              <div key={index} className="d-inline-flex align-items-center gap-2 px-3" style={{ whiteSpace: 'nowrap' }}>
                <span style={{ fontSize: '1.2rem' }}>{item.emoji}</span>
                <strong style={{ color: 'var(--accent-gold)', letterSpacing: '1px', fontSize: '0.85rem' }}>
                  {item.title}:
                </strong>
                <span style={{ color: 'var(--text-primary)', fontWeight: '500', fontSize: '0.9rem' }}>
                  {item.text}
                </span>
                <span className="ms-4 opacity-30" style={{ color: 'var(--accent-teal)' }}>✦</span>
              </div>
            ))}
          </div>
        </marquee>
      </div>
    </Container>
  );
};

export default VisionMarquee;
