import React, { useState } from 'react';
import { Container, Button, Offcanvas } from 'react-bootstrap';
import { motion } from 'framer-motion';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ activeRegion, setActiveRegion, activeCategory, setActiveCategory, watchlistCount, onSearchChange, searchTerm }) => {
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const categories = ["All", "Upcoming", "Hollywood", "Bollywood", "South Cinema", "Web Series (OTT)", "Watchlist", "MovieGPT 🤖"];

  return (
    <header 
      className="sticky-top" 
      style={{ 
        background: 'var(--overlay-bg)', 
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--card-border)', 
        boxShadow: 'var(--card-shadow)',
        zIndex: 1030 
      }}
    >
      <Container className="py-2">
        <div className="d-flex align-items-center justify-content-between gap-2">
          
          {/* Logo & Brand */}
          <div className="d-flex align-items-center gap-2 cursor-pointer" onClick={() => { setActiveCategory("All"); }}>
            <span style={{ fontSize: '1.6rem', filter: 'drop-shadow(0 0 8px rgba(0, 242, 254, 0.4))' }} aria-hidden="true">🎬</span>
            <h1 id="site-title" className="m-0 fs-4 fw-bold cyber-text-gradient" style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.5px', cursor: 'pointer' }}>
              Filmy<span style={{ color: 'var(--text-primary)' }}>Nation</span>
            </h1>
          </div>

          {/* Desktop Category Navigation */}
          <nav className="d-none d-lg-flex align-items-center gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`btn btn-sm rounded-pill px-3 py-1.5 transition-all ${activeCategory === cat ? 'fw-semibold' : 'btn-link text-decoration-none'}`}
                style={{ 
                  fontSize: '0.85rem',
                  color: activeCategory === cat ? '#FFF' : 'var(--text-secondary)',
                  background: activeCategory === cat ? 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-teal) 100%)' : 'transparent',
                  boxShadow: activeCategory === cat ? 'var(--glow-effect)' : 'none',
                  border: 'none'
                }}
              >
                {cat} {cat === "Watchlist" && watchlistCount > 0 && `(${watchlistCount})`}
              </button>
            ))}
          </nav>

          {/* Right Action Controls */}
          <div className="d-flex align-items-center gap-1.5">
            {/* Desktop-only Region Toggler */}
            <div className="d-none d-sm-flex btn-group rounded-pill overflow-hidden border border-secondary border-opacity-25" style={{ background: 'var(--bg-tertiary)' }}>
              <Button 
                size="sm" 
                variant={activeRegion === 'US' ? 'info' : 'outline-secondary'} 
                onClick={() => setActiveRegion('US')}
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                Global 🌍
              </Button>
              <Button 
                size="sm" 
                variant={activeRegion === 'IN' ? 'info' : 'outline-secondary'} 
                onClick={() => setActiveRegion('IN')}
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                India 🇮🇳
              </Button>
            </div>

            {/* Watchlist Quick Access Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(activeCategory === "Watchlist" ? "All" : "Watchlist")}
              className="btn btn-sm d-flex align-items-center gap-1 px-2.5 py-1.5 rounded-pill border-0"
              style={{ 
                background: activeCategory === "Watchlist" ? 'var(--accent-gold)' : 'var(--bg-tertiary)', 
                color: activeCategory === "Watchlist" ? '#fff' : 'var(--text-primary)', 
                fontSize: '0.8rem' 
              }}
            >
              <span>Bookmark</span>
              <span className="badge rounded-circle bg-dark text-light px-1.5 py-0.5" style={{ fontSize: '0.7rem' }}>{watchlistCount}</span>
            </motion.button>

            <ThemeToggle />

            {/* Mobile Offcanvas Hamburger Button */}
            <Button
              variant="outline-secondary"
              className="d-lg-none rounded-circle p-2 border-0"
              onClick={() => setShowMobileMenu(true)}
              aria-label="Toggle Navigation Menu"
              style={{ color: 'var(--text-primary)', background: 'var(--bg-tertiary)' }}
            >
              ☰
            </Button>
          </div>
        </div>
      </Container>

      {/* Mobile Navigation Drawer (Offcanvas) */}
      <Offcanvas 
        show={showMobileMenu} 
        onHide={() => setShowMobileMenu(false)} 
        placement="end"
        style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
      >
        <Offcanvas.Header closeButton closeVariant={document.documentElement.getAttribute('data-theme') === 'dark' ? 'white' : undefined}>
          <Offcanvas.Title className="d-flex align-items-center gap-2">
            <span style={{ fontSize: '1.5rem', color: 'var(--accent-gold)' }}>🎬</span>
            <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 'bold' }}>FilmyNation Menu</span>
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column gap-3">
          {/* Region Switcher for Mobile */}
          <div className="d-flex flex-column gap-2 mb-2">
            <h6 className="text-muted text-uppercase small fw-bold px-1 mb-1">Region Selection</h6>
            <div className="btn-group w-100 rounded-3 overflow-hidden border border-secondary border-opacity-25" style={{ background: 'var(--bg-tertiary)' }}>
              <Button 
                variant={activeRegion === 'US' ? 'info' : 'outline-secondary'} 
                onClick={() => setActiveRegion('US')}
                className="py-2"
                style={{ fontSize: '0.85rem' }}
              >
                Global 🌍
              </Button>
              <Button 
                variant={activeRegion === 'IN' ? 'info' : 'outline-secondary'} 
                onClick={() => setActiveRegion('IN')}
                className="py-2"
                style={{ fontSize: '0.85rem' }}
              >
                India 🇮🇳
              </Button>
            </div>
          </div>

          <div className="d-flex flex-column gap-2">
            <h6 className="text-muted text-uppercase small fw-bold px-1 mb-1">Categories</h6>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setShowMobileMenu(false); }}
                className={`btn text-start rounded-3 px-3 py-2 ${activeCategory === cat ? 'text-white fw-semibold' : ''}`}
                style={{ 
                  fontSize: '0.95rem',
                  background: activeCategory === cat ? 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-teal) 100%)' : 'var(--bg-tertiary)',
                  border: activeCategory === cat ? 'none' : '1px solid var(--card-border)',
                  color: activeCategory === cat ? '#FFF' : 'var(--text-primary)'
                }}
              >
                {cat} {cat === "Watchlist" && watchlistCount > 0 && `(${watchlistCount})`}
              </button>
            ))}
          </div>

          <div className="mt-auto pt-3 border-top border-secondary border-opacity-25 text-center text-muted small">
            FilmyNation • Gateway to Global Cinema
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </header>
  );
};

export default Navbar;

