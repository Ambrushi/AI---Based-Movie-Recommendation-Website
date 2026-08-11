import React, { useState, useEffect } from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../store/themeStore';

export const MovieCard = ({ movie, onClick, category = '' }) => {
  const { 
    id,
    title, 
    posterUrl, 
    rating, 
    releaseYear, 
    genres = [], 
    duration,
    watchProviders = [],
    isTheatrical = true 
  } = movie;
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if device is mobile / touch screen
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768 || window.matchMedia('(hover: none)').matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Theme & Watchlist integration from Zustand store
  const { theme, watchlist, toggleWatchlist } = useThemeStore();
  const isWatchlisted = watchlist.some((m) => m.id === id);
  const isLight = theme === 'light';

  // Framer Motion Variants for Movie Card
  const cardVariants = {
    initial: { scale: 1, y: 0, boxShadow: 'var(--card-shadow)' },
    hover: { 
      scale: 1.04, 
      y: -6, 
      boxShadow: 'var(--glow-effect)',
      borderColor: 'var(--accent-gold)'
    }
  };

  // Variants for Hover Details Overlay
  const overlayVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.2, ease: 'easeOut' } 
    }
  };

  const showOverlay = isHovered || isMobile;

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={`position-relative w-100 h-100 overflow-hidden ${category ? `card-glow-${category}` : ''}`}
      style={{ 
        cursor: 'pointer',
        borderRadius: '16px',
        border: '1px solid var(--card-border)',
        background: 'var(--bg-secondary)',
        aspectRatio: '2/3',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease'
      }}
    >
      {/* Watchlist Ribbon Trigger (Top Left) */}
      <div 
        className="position-absolute" 
        style={{ 
          top: '10px', 
          left: '10px', 
          zIndex: 10,
          cursor: 'pointer' 
        }}
        onClick={(e) => {
          e.stopPropagation(); // Stop navigation click
          toggleWatchlist(movie);
        }}
      >
        <motion.div
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          style={{
            background: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(5, 5, 8, 0.75)',
            backdropFilter: 'blur(10px)',
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid ${isWatchlisted ? 'var(--accent-gold)' : 'var(--card-border)'}`,
            color: isWatchlisted ? 'var(--accent-gold)' : 'var(--text-primary)'
          }}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill={isWatchlisted ? "currentColor" : "none"} 
            stroke="currentColor" 
            strokeWidth="2" 
            style={{ width: '15px', height: '15px' }}
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </motion.div>
      </div>

      {/* Ratings Float (Top Right) */}
      {rating && (
        <div 
          className="position-absolute" 
          style={{ 
            top: '10px', 
            right: '10px', 
            zIndex: 10
          }}
        >
          <Badge 
            bg="none"
            style={{
              background: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(5, 5, 8, 0.75)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--card-border)',
              color: isLight ? '#0284C7' : '#FFD700',
              padding: '5px 8px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '0.75rem',
              letterSpacing: '0.02em'
            }}
          >
            ★ {Number(rating).toFixed(1)}
          </Badge>
        </div>
      )}

      {/* Main Poster Image */}
      <div className="w-100 h-100">
        {!posterUrl || imageError ? (
          <div 
            className="d-flex flex-column align-items-center justify-content-center text-center p-3 w-100 h-100"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)'
            }}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1.5" 
              style={{ width: '36px', height: '36px', color: 'var(--text-muted)', marginBottom: '8px' }}
            >
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
            <span className="fw-semibold text-truncate w-100 px-2" style={{ fontSize: '0.85rem' }}>{title}</span>
          </div>
        ) : (
          <img
            src={posterUrl}
            alt={title}
            onError={() => setImageError(true)}
            className="w-100 h-100 object-fit-cover"
            style={{
              objectFit: 'cover',
              transition: 'transform 0.4s ease',
              transform: isHovered ? 'scale(1.05)' : 'scale(1)'
            }}
          />
        )}
      </div>

      {/* Slide-Up Overlay (Theme-adapted for Light & Dark mode readability) */}
      <AnimatePresence>
        {showOverlay && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="position-absolute bottom-0 start-0 w-100 p-2.5 d-flex flex-column justify-content-end"
            style={{
              background: isLight
                ? 'linear-gradient(to top, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.8) 70%, transparent 100%)'
                : 'linear-gradient(to top, rgba(5, 5, 10, 0.96) 0%, rgba(5, 5, 10, 0.8) 70%, transparent 100%)',
              height: isMobile ? '65%' : '80%',
              zIndex: 3
            }}
          >

            {/* Title & Metadata */}
            <h4 
              className="text-truncate mb-1" 
              style={{ 
                fontFamily: 'var(--font-sans)', 
                fontWeight: '700', 
                fontSize: '0.95rem',
                color: 'var(--text-primary)'
              }}
            >
              {title}
            </h4>
            <div className="d-flex align-items-center gap-1.5 mb-1.5" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              <span>{releaseYear}</span>
              <span>•</span>
              <span>{duration || "Feature"}</span>
              {isTheatrical && (
                <span className="fw-semibold ms-auto" style={{ fontSize: '0.65rem', color: 'var(--accent-gold)' }}>THEATER</span>
              )}
            </div>

            {/* Genres */}
            <div className="d-flex flex-wrap gap-1 mb-2">
              {genres.slice(0, 2).map((genre) => (
                <span 
                  key={genre} 
                  style={{ 
                    fontSize: '0.62rem', 
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--card-border)'
                  }}
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* Quick Action Button */}
            <Button 
              size="sm" 
              className="w-100 rounded-pill border-0 fw-semibold text-white py-1.5"
              style={{ 
                background: 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-teal) 100%)',
                fontSize: '0.72rem',
                letterSpacing: '0.04em'
              }}
            >
              DETAILS
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
export default MovieCard;

