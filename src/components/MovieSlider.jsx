import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge, Spinner } from 'react-bootstrap';
import { useTrendingMovies } from '../hooks/useMovies';

export const MovieSlider = ({ region = 'US' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const videoRef = useRef(null);

  // Load trending movies dynamically from our React Query hooks
  const { data: movies = [], isLoading } = useTrendingMovies(region, 'movie');

  const introSlide = {
    id: 'intro-video',
    title: 'Experience FilmyNation',
    overview: 'Dive deep into the ultimate cinematic database. Stream trailers, explore curated catalogs, and build your own watchlist with high-performance responsiveness.',
    isVideo: true,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    rating: '9.9',
    releaseYear: '2026',
    duration: 'Cinematic Intro',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80'
  };

  const allSlides = [introSlide, ...movies];

  useEffect(() => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVideoPlaying, currentIndex]);

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.98
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.4 }
      }
    },
    exit: (direction) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.98,
      transition: {
        x: { type: 'spring', stiffness: 300, damping: 30 },
        opacity: { duration: 0.4 }
      }
    })
  };

  const handleNext = () => {
    if (allSlides.length === 0) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % allSlides.length);
  };

  const handlePrev = () => {
    if (allSlides.length === 0) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + allSlides.length) % allSlides.length);
  };

  if (isLoading) {
    return (
      <div 
        className="d-flex align-items-center justify-content-center" 
        style={{ height: '480px', background: 'var(--bg-secondary)', borderRadius: '24px' }}
      >
        <Spinner animation="border" variant="info" />
      </div>
    );
  }

  if (allSlides.length === 0) {
    return (
      <div 
        className="d-flex align-items-center justify-content-center text-center text-muted" 
        style={{ height: '480px', background: 'var(--bg-secondary)', borderRadius: '24px' }}
      >
        No featured titles available.
      </div>
    );
  }

  const currentMovie = allSlides[currentIndex];

  return (
    <div 
      className="position-relative w-100 mb-5 overflow-hidden hero-slider-container" 
      style={{ 
        height: '480px', 
        borderRadius: '24px', 
        background: '#050508',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), inset 0 0 40px rgba(0, 0, 0, 0.6)',
        border: '1px solid rgba(255, 255, 255, 0.05)'
      }}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="position-absolute w-100 h-100 d-flex align-items-center hero-slider-content"
          style={{
            padding: 'var(--spacing-xxl)',
            overflow: 'hidden'
          }}
        >
          {/* Ambient Blurred Background (Creates clear layout style, avoids pixelated stretching) */}
          {!currentMovie.isVideo && (
            <>
              <div 
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  backgroundImage: `url(${currentMovie.posterUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  filter: 'blur(35px) brightness(0.22) contrast(1.1)',
                  transform: 'scale(1.15)',
                  zIndex: 1,
                  pointerEvents: 'none'
                }}
              />
              <div 
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  background: 'linear-gradient(90deg, rgba(5, 5, 8, 0.95) 0%, rgba(5, 5, 8, 0.6) 50%, rgba(5, 5, 8, 0.95) 100%)',
                  zIndex: 2,
                  pointerEvents: 'none'
                }}
              />
            </>
          )}

          {/* Video Backdrop */}
          {currentMovie.isVideo && (
            <div className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden" style={{ zIndex: 1 }}>
              <video
                ref={videoRef}
                src={currentMovie.videoUrl}
                autoPlay
                loop
                muted={isVideoMuted}
                playsInline
                className="w-100 h-100 object-fit-cover"
                style={{ filter: 'brightness(0.5)' }}
              />
              <div 
                className="position-absolute top-0 start-0 w-100 h-100" 
                style={{
                  background: 'linear-gradient(90deg, rgba(5, 5, 8, 0.95) 0%, rgba(5, 5, 8, 0.3) 50%, rgba(5, 5, 8, 0.95) 100%)'
                }}
              />
            </div>
          )}

          {/* Grid Layout Container */}
          <div className="container-fluid h-100 position-relative" style={{ zIndex: 5 }}>
            <div className="row h-100 align-items-center">
              
              {/* Left Column: Metadata & Details */}
              <div className="col-12 col-md-7 col-lg-8 text-start d-flex flex-column justify-content-center pe-md-5">
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="d-flex gap-2 align-items-center mb-2"
                >
                  <Badge 
                    bg="none" 
                    style={{ 
                      background: 'rgba(6, 182, 212, 0.15)', 
                      border: '1px solid var(--accent-teal)', 
                      color: 'var(--accent-teal)',
                      padding: '6px 12px',
                      fontWeight: '700',
                      borderRadius: '8px'
                    }}
                  >
                    ★ {currentMovie.rating}
                  </Badge>
                  <span className="text-white-50 small fw-medium">{currentMovie.releaseYear} • {currentMovie.duration}</span>
                  {currentMovie.isVideo && (
                    <Badge bg="danger" className="text-uppercase ms-2 small fw-bold" style={{ letterSpacing: '0.08em', borderRadius: '6px' }}>
                      Live Teaser
                    </Badge>
                  )}
                </motion.div>

                <motion.h2
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="display-4 fw-bold text-white mb-2 hero-slider-title"
                  style={{ 
                    fontFamily: 'var(--font-serif)', 
                    textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                    lineHeight: '1.15'
                  }}
                >
                  {currentMovie.title}
                </motion.h2>

                <motion.p
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-white-50 mb-3 hero-slider-desc"
                  style={{ 
                    fontSize: '1.05rem', 
                    lineHeight: '1.6', 
                    maxWidth: '650px',
                    textShadow: '0 1px 4px rgba(0,0,0,0.4)',
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {currentMovie.overview}
                </motion.p>


                {/* Controls / Call To Action */}
                <motion.div 
                  initial={{ y: 20, opacity: 0 }} 
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="d-flex gap-3 align-items-center"
                >
                  {currentMovie.isVideo ? (
                    <>
                      <button
                        onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                        className="btn btn-warning rounded-pill px-4 py-2.5 d-flex align-items-center gap-2 fw-semibold"
                        style={{ fontSize: '0.9rem', boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)' }}
                      >
                        {isVideoPlaying ? '⏸ Pause Trailer' : '▶ Play Trailer'}
                      </button>
                      <button
                        onClick={() => setIsVideoMuted(!isVideoMuted)}
                        className="btn btn-outline-light rounded-pill px-4 py-2.5 d-flex align-items-center gap-2 fw-semibold"
                        style={{ fontSize: '0.9rem', backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.2)' }}
                      >
                        {isVideoMuted ? '🔊 Unmute Audio' : '🔇 Mute Audio'}
                      </button>
                    </>
                  ) : (
                    <a
                      href={`/movie/${currentMovie.imdbId || encodeURIComponent(currentMovie.title)}`}
                      className="btn btn-warning rounded-pill px-4 py-2.5 d-flex align-items-center gap-2 fw-semibold text-dark"
                      style={{ 
                        fontSize: '0.9rem', 
                        boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)',
                        textDecoration: 'none'
                      }}
                    >
                      ▶ Watch details & reviews
                    </a>
                  )}
                </motion.div>
              </div>

              {/* Right Column: Crisp Unstretched Poster Display */}
              {!currentMovie.isVideo && (
                <div className="col-md-5 col-lg-4 d-none d-md-flex justify-content-center align-items-center">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0, x: 50 }}
                    animate={{ scale: 1, opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
                    style={{
                      width: '240px',
                      height: '350px',
                      borderRadius: '16px',
                      overflow: 'hidden',
                      boxShadow: '0 15px 35px rgba(0, 0, 0, 0.6), 0 0 30px rgba(139, 92, 246, 0.15)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      background: '#161720'
                    }}
                    whileHover={{ scale: 1.03 }}
                  >
                    <img 
                      src={currentMovie.posterUrl} 
                      alt={currentMovie.title} 
                      className="w-100 h-100 object-fit-cover"
                      style={{ display: 'block' }}
                    />
                  </motion.div>
                </div>
              )}

            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons (Sleek Glassmorphic Chevrons) */}
      <button
        onClick={handlePrev}
        className="position-absolute start-0 top-50 translate-middle-y ms-4 rounded-circle border-0 d-flex align-items-center justify-content-center"
        style={{
          width: '46px',
          height: '46px',
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#fff',
          zIndex: 10,
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
        }}
        aria-label="Previous slide"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>
      
      <button
        onClick={handleNext}
        className="position-absolute end-0 top-50 translate-middle-y me-4 rounded-circle border-0 d-flex align-items-center justify-content-center"
        style={{
          width: '46px',
          height: '46px',
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          color: '#fff',
          zIndex: 10,
          cursor: 'pointer',
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1.08)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
        }}
        aria-label="Next slide"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </button>

      {/* Slider Indicators (Premium Capsule Dot Style) */}
      <div 
        className="position-absolute bottom-0 start-50 translate-middle-x mb-4 d-flex gap-2 align-items-center"
        style={{ zIndex: 10 }}
      >
        {allSlides.map((_, index) => {
          const isActive = index === currentIndex;
          return (
            <button
              key={index}
              onClick={() => {
                setDirection(index > currentIndex ? 1 : -1);
                setCurrentIndex(index);
              }}
              className="border-0"
              style={{
                width: isActive ? '24px' : '8px',
                height: '8px',
                borderRadius: '8px',
                backgroundColor: isActive ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.25)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                padding: 0,
                cursor: 'pointer',
                boxShadow: isActive ? '0 0 8px var(--accent-gold)' : 'none'
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
};

export default MovieSlider;

