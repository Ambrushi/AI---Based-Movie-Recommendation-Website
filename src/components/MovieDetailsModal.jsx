import React from 'react';
import { Modal, Badge, Button, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';

export const MovieDetailsModal = ({ movie, show, onHide }) => {
  if (!movie) return null;

  const { 
    title, 
    posterUrl, 
    rating, 
    releaseYear, 
    genres = [], 
    duration,
    watchProviders = [],
    isTheatrical,
    director = "Unknown",
    cast = [],
    trailerUrl,
    overview = "No synopsis details available at this time."
  } = movie;

  const getBookingLink = (movieTitle) => {
    return `https://www.google.com/search?q=book+tickets+for+${encodeURIComponent(movieTitle)}+showtimes`;
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      contentClassName="border-0 rounded-4 overflow-hidden shadow-lg"
      style={{
        backdropFilter: 'blur(10px)',
        background: 'rgba(0, 0, 0, 0.4)'
      }}
    >
      <div 
        style={{
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          position: 'relative'
        }}
      >
        {/* Close Button */}
        <button
          onClick={onHide}
          className="position-absolute border-0 rounded-circle d-flex align-items-center justify-content-center"
          style={{
            top: '16px',
            right: '16px',
            width: '36px',
            height: '36px',
            background: 'rgba(0, 0, 0, 0.6)',
            color: '#fff',
            fontSize: '1.2rem',
            zIndex: 99,
            cursor: 'pointer'
          }}
          aria-label="Close modal"
        >
          ×
        </button>

        {/* Video Trailer Header */}
        <div className="ratio ratio-16x9 w-100" style={{ background: '#000' }}>
          {trailerUrl ? (
            <iframe
              src={trailerUrl}
              title={`${title} Trailer`}
              allowFullScreen
              style={{ border: 0 }}
            />
          ) : (
            <div className="d-flex flex-column align-items-center justify-content-center text-center p-4">
              <span style={{ fontSize: '3rem' }}>🎬</span>
              <p className="text-muted mt-2">Trailer not available yet</p>
            </div>
          )}
        </div>

        {/* Modal Info Content */}
        <Modal.Body className="p-4">
          <Row className="gy-4">
            {/* Poster column */}
            <Col xs={12} md={4} className="text-center text-md-start">
              <img 
                src={posterUrl || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80'} 
                alt={`${title} poster`}
                className="img-fluid rounded-3 shadow-lg"
                style={{
                  maxHeight: '300px',
                  objectFit: 'cover',
                  border: '1px solid var(--card-border)'
                }}
              />
            </Col>

            {/* Content Details */}
            <Col xs={12} md={8}>
              <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                <Badge bg="warning" text="dark" className="fw-bold px-2 py-1">
                  ★ {Number(rating).toFixed(1)}
                </Badge>
                <span className="text-muted small">{releaseYear} • {duration || "Feature"}</span>
                {isTheatrical && (
                  <span className="badge bg-info text-dark" style={{ fontSize: '0.75rem' }}>
                    <span className="pulse-indicator me-1"></span> In Theaters
                  </span>
                )}
              </div>

              <h2 className="mb-3" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>{title}</h2>
              
              <div className="d-flex flex-wrap gap-1 mb-3">
                {genres.map((genre) => (
                  <Badge key={genre} bg="none" className="border border-secondary border-opacity-50 text-secondary">
                    {genre}
                  </Badge>
                ))}
              </div>

              <p className="text-secondary" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{overview}</p>

              <hr className="border-secondary border-opacity-25" />

              <div className="mb-2">
                <span className="text-muted fw-semibold">Director: </span>
                <span style={{ color: 'var(--text-primary)' }}>{director}</span>
              </div>

              <div className="mb-3">
                <span className="text-muted fw-semibold">Cast: </span>
                <span style={{ color: 'var(--text-primary)' }}>{cast.join(', ') || "Unknown"}</span>
              </div>

              {/* Streaming options */}
              {watchProviders.length > 0 && (
                <div className="mb-4">
                  <span className="text-muted d-block mb-1" style={{ fontSize: '0.8rem' }}>Where to stream:</span>
                  <div className="d-flex flex-wrap gap-1">
                    {watchProviders.map((provider) => (
                      <Badge key={provider} bg="none" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--card-border)' }}>
                        {provider}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Book tickets actions */}
              {isTheatrical && (
                <Button 
                  variant="warning" 
                  href={getBookingLink(title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-100 py-2 fw-bold text-dark rounded-pill"
                  style={{ background: 'var(--accent-gold)', border: 'none' }}
                >
                  🎟️ Buy Tickets Now (Showtimes)
                </Button>
              )}
            </Col>
          </Row>
        </Modal.Body>
      </div>
    </Modal>
  );
};

export default MovieDetailsModal;
