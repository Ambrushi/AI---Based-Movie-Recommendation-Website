import React, { useState } from 'react';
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

  // Watchlist integration from Zustand store
  const { watchlist, toggleWatchlist } = useThemeStore();
  const isWatchlisted = watchlist.some((m) => m.id === id);

  // Framer Motion Variants for Movie Card
  const cardVariants = {
    initial: { scale: 1, y: 0, rotateY: 0, rotateX: 0, boxShadow: 'var(--card-shadow)' },
    hover: { 
      scale: 1.06, 
      y: -8, 
      rotateY: 6,
      rotateX: -3,
      boxShadow: '0 0 25px rgba(0, 242, 254, 0.4), 0 0 40px rgba(157, 80, 187, 0.25)',
      borderColor: 'rgba(0, 242, 254, 0.6)'
    }
  };

  // Variants for Hover Details Overlay (Streaming layout slide-up)
  const overlayVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.25, ease: 'easeOut' } 
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={`position-relative h-100 overflow-hidden ${category ? `card-glow-${category}` : ''}`}
      style={{ 
        cursor: 'pointer',
        borderRadius: '16px',
        border: '1px solid var(--card-border)',
        background: 'var(--bg-secondary)',
        aspectRatio: '2/3',
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
        perspective: '1000px',
        transformStyle: 'preserve-3d'
      }}
    >
      {/* Watchlist Ribbon Trigger (Top Left) */}
      <div 
        className="position-absolute" 
        style={{ 
          top: '12px', 
          left: '12px', 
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
            background: 'rgba(5, 5, 8, 0.75)',
            backdropFilter: 'blur(10px)',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid ${isWatchlisted ? 'var(--accent-gold)' : 'rgba(255,255,255,0.1)'}`,
            color: isWatchlisted ? 'var(--accent-gold)' : '#fff'
          }}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill={isWatchlisted ? "currentColor" : "none"} 
            stroke="currentColor" 
            strokeWidth="2" 
            style={{ width: '16px', height: '16px' }}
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
            top: '12px', 
            right: '12px', 
            zIndex: 10
          }}
        >
          <Badge 
            bg="none"
            style={{
              background: 'rgba(5, 5, 8, 0.75)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: 'var(--accent-teal)',
              padding: '6px 10px',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '0.8rem',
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
            className="d-flex flex-column align-items-center justify-content-center text-center p-4 w-100 h-100"
            style={{
              background: 'linear-gradient(135deg, #121217 0%, #1c1c24 100%)'
            }}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1" 
              style={{ width: '40px', height: '40px', color: 'var(--text-muted)', marginBottom: '8px' }}
            >
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>{title}</span>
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

      {/* Slide-Up Hover Card Overlay (Streaming App Aesthetic) */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="position-absolute bottom-0 start-0 w-100 p-3 d-flex flex-column justify-content-end"
            style={{
              background: 'linear-gradient(to top, rgba(5, 5, 8, 0.98) 0%, rgba(5, 5, 8, 0.8) 60%, transparent 100%)',
              height: '80%',
              zIndex: 3
            }}
          >
            {/* Title & Metadata */}
            <h4 
              className="text-white text-truncate mb-1" 
              style={{ 
                fontFamily: 'var(--font-sans)', 
                fontWeight: '700', 
                fontSize: '1.05rem',
                textShadow: '0 2px 4px rgba(0,0,0,0.5)'
              }}
            >
              {title}
            </h4>
            <div className="d-flex align-items-center gap-2 mb-2" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <span>{releaseYear}</span>
              <span>•</span>
              <span>{duration || "Feature"}</span>
              {isTheatrical && (
                <span className="text-info fw-semibold" style={{ fontSize: '0.7rem' }}>THEATER</span>
              )}
            </div>

            {/* Genres */}
            <div className="d-flex flex-wrap gap-1 mb-2">
              {genres.slice(0, 2).map((genre) => (
                <span 
                  key={genre} 
                  style={{ 
                    fontSize: '0.65rem', 
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* Streaming Icons / Badges */}
            {watchProviders && watchProviders.length > 0 && (
              <div className="mb-3" style={{ fontSize: '0.7rem' }}>
                <span className="text-white-50 d-block mb-1">Stream on:</span>
                <div className="d-flex flex-wrap gap-1">
                  {watchProviders.map((provider) => (
                    <Badge 
                      key={provider} 
                      bg="none" 
                      style={{ 
                        fontSize: '0.6rem', 
                        background: 'rgba(139, 92, 246, 0.15)', 
                        color: 'var(--accent-gold)',
                        border: '1px solid rgba(139, 92, 246, 0.2)' 
                      }}
                    >
                      {provider}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Action Button */}
            <Button 
              size="sm" 
              className="w-100 rounded-pill border-0 fw-semibold text-white py-2"
              style={{ 
                background: 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-teal) 100%)',
                fontSize: '0.75rem',
                letterSpacing: '0.05em'
              }}
            >
              VIEW DETAILS
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
export default MovieCard;
