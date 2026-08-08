import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';

const Footer = ({ setActiveCategory }) => {
  return (
    <footer 
      className="mt-5 pt-5 pb-4 border-top border-secondary border-opacity-25" 
      style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
    >
      <Container>
        <Row className="gy-4 justify-content-between mb-5">
          {/* Column 1: Brand Info */}
          <Col xs={12} md={4}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <span style={{ fontSize: '1.8rem', color: 'var(--accent-gold)' }} aria-hidden="true">🎬</span>
              <h2 className="m-0 fs-4 fw-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>
                Filmy<span style={{ color: 'var(--accent-gold)' }}>Nation</span>
              </h2>
            </div>
            <p className="small mb-3" style={{ lineHeight: '1.6', maxWidth: '340px' }}>
              FilmyNation is your ultimate cinematic destination. Track real-time streaming availability across OTT platforms, discover upcoming global blockbusters, and leverage AI recommendations.
            </p>
            <div className="d-flex gap-2">
              <span className="badge bg-dark border border-secondary border-opacity-25 px-2.5 py-1.5 text-light">
                ⚡ Powered by OMDb & Watchmode
              </span>
            </div>
          </Col>

          {/* Column 2: Quick Links */}
          <Col xs={6} sm={4} md={2}>
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '1px' }}>
              Categories
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small m-0">
              <li>
                <button onClick={() => setActiveCategory("Hollywood")} className="btn btn-link p-0 text-decoration-none text-muted text-start" style={{ fontSize: '0.88rem' }}>
                  Hollywood Blockbusters
                </button>
              </li>
              <li>
                <button onClick={() => setActiveCategory("Bollywood")} className="btn btn-link p-0 text-decoration-none text-muted text-start" style={{ fontSize: '0.88rem' }}>
                  Bollywood Cinema
                </button>
              </li>
              <li>
                <button onClick={() => setActiveCategory("South Cinema")} className="btn btn-link p-0 text-decoration-none text-muted text-start" style={{ fontSize: '0.88rem' }}>
                  South Indian Hits
                </button>
              </li>
              <li>
                <button onClick={() => setActiveCategory("Web Series (OTT)")} className="btn btn-link p-0 text-decoration-none text-muted text-start" style={{ fontSize: '0.88rem' }}>
                  OTT Web Series
                </button>
              </li>
              <li>
                <button onClick={() => setActiveCategory("MovieGPT 🤖")} className="btn btn-link p-0 text-decoration-none text-muted text-start" style={{ fontSize: '0.88rem' }}>
                  MovieGPT AI Bot 🤖
                </button>
              </li>
            </ul>
          </Col>

          {/* Column 3: Features */}
          <Col xs={6} sm={4} md={3}>
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '1px' }}>
              Platform Features
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small m-0">
              <li className="d-flex align-items-center gap-2">
                <span>🍿</span> Real-Time Streaming Providers
              </li>
              <li className="d-flex align-items-center gap-2">
                <span>⭐</span> Global IMDb & OMDb Ratings
              </li>
              <li className="d-flex align-items-center gap-2">
                <span>📌</span> Custom Bookmarks Watchlist
              </li>
              <li className="d-flex align-items-center gap-2">
                <span>🌙</span> Midnight & Light Aesthetics
              </li>
            </ul>
          </Col>

          {/* Column 4: Newsletter */}
          <Col xs={12} sm={4} md={3}>
            <h6 className="text-white text-uppercase small fw-bold mb-3" style={{ letterSpacing: '1px' }}>
              Stay Updated
            </h6>
            <p className="small mb-3">Subscribe to get weekly release alerts and streaming updates directly.</p>
            <div className="input-group">
              <input 
                type="email" 
                placeholder="Enter your email..." 
                className="form-control form-control-sm border-0 bg-dark text-white rounded-start-pill px-3"
                style={{ fontSize: '0.85rem' }}
              />
              <Button variant="warning" size="sm" className="rounded-end-pill px-3 fw-semibold">
                Join
              </Button>
            </div>
          </Col>
        </Row>

        {/* Footer Bottom Bar */}
        <div className="pt-4 border-top border-secondary border-opacity-10 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 text-center text-sm-start">
          <div className="small text-muted">
            © {new Date().getFullYear()} <strong className="text-white">FilmyNation</strong>. Crafted with ❤️ for movie lovers worldwide.
          </div>
          <div className="d-flex gap-3 small text-muted">
            <span className="cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="cursor-pointer">API Status</span>
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
