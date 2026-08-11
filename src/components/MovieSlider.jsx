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

  // Load trending movies dynamically from React Query hooks
  const { data: movies = [], isLoading } = useTrendingMovies(region, 'movie');

  const introSlide = {
    id: 'intro-video',
    title: 'Experience FilmyNation',
    overview: 'Explore real-time streaming availability across OTT platforms, discover upcoming global blockbusters, and build your custom watchlist with maximum responsiveness.',
    isVideo: true,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    rating: '9.9',
    releaseYear: '2026',
    duration: 'Cinematic Teaser',
    posterUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80'
  };

  const allSlides = [introSlide, ...movies.slice(0, 8)]; // Cap slides for clean navigation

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
      x: direction > 0 ? 500 : -500,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: 'easeOut' }
    },
    exit: (direction) => ({
      x: direction < 0 ? 500 : -500,
      opacity: 0,
      transition: { duration: 0.4, ease: 'easeIn' }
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
        style={{ height: '380px', background: 'var(--bg-secondary)', borderRadius: '24px' }}
      >
        <Spinner animation="border" variant="info" />
      </div>
    );
  }

  if (allSlides.length === 0) return null;

  const currentMovie = allSlides[currentIndex];

  return (
    <div 
      className="position-relative overflow-hidden hero-slider-container shadow-lg"
      style={{
        borderRadius: '24px',
        height: '440px',
        background: '#090A0F',
        border: '1px solid var(--card-border)'
      }}
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentMovie.id}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="position-absolute top-0 start-0 w-100 h-100"
        >
          {/* Background Image/Video */}
          {currentMovie.isVideo ? (
            <video
              ref={videoRef}
              src={currentMovie.videoUrl}
              poster={currentMovie.posterUrl}
              muted={isVideoMuted}
              loop
              playsInline
              className="w-100 h-100 object-fit-cover"
              style={{ filter: 'brightness(0.6)' }}
            />
          ) : (
            <img
              src={currentMovie.posterUrl}
              alt={currentMovie.title}
              className="w-100 h-100 object-fit-cover"
              style={{ filter: 'brightness(0.5)' }}
            />
          )}

          {/* Dark Overlay Gradient */}
          <div 
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              background: 'linear-gradient(to top, rgba(9, 10, 15, 0.95) 0%, rgba(9, 10, 15, 0.4) 60%, rgba(9, 10, 15, 0.2) 100%)'
            }}
          />

          {/* Content overlay */}
          <div className="position-absolute bottom-0 start-0 w-100 p-3 p-md-5 hero-slider-content d-flex flex-column justify-content-end text-white">
            <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
              <Badge bg="warning" className="text-dark fw-bold px-2.5 py-1">
                ★ {currentMovie.rating || '8.5'}
              </Badge>
              <span className="small text-white-50">{currentMovie.releaseYear} • {currentMovie.duration || 'Movie'}</span>
              {currentMovie.isVideo && (
                <Badge bg="danger" className="text-white px-2 py-1">LIVE TEASER</Badge>
              )}
            </div>

            <h2 className="display-6 fw-bold mb-2 hero-slider-title text-white" style={{ fontFamily: 'var(--font-serif)' }}>
              {currentMovie.title}
            </h2>

            <p className="hero-slider-desc text-white-50 mb-3" style={{ maxWidth: '600px', fontSize: '0.95rem' }}>
              {currentMovie.overview}
            </p>

            {/* Video Controls */}
            {currentMovie.isVideo && (
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button
                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                  className="btn btn-sm btn-warning rounded-pill px-3 py-1.5 fw-semibold"
                  style={{ fontSize: '0.8rem' }}
                >
                  {isVideoPlaying ? '⏸️ Pause' : '▶️ Play'}
                </button>
                <button
                  onClick={() => setIsVideoMuted(!isVideoMuted)}
                  className="btn btn-sm btn-outline-light rounded-pill px-3 py-1.5 fw-semibold"
                  style={{ fontSize: '0.8rem' }}
                >
                  {isVideoMuted ? '🔇 Unmute Audio' : '🔊 Mute Audio'}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Slider Left/Right Arrows */}
      <button
        onClick={handlePrev}
        className="position-absolute top-50 start-0 translate-middle-y btn btn-sm rounded-circle m-2 m-md-3 d-flex align-items-center justify-content-center"
        style={{
          width: '38px',
          height: '38px',
          background: 'rgba(0, 0, 0, 0.6)',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.2)',
          zIndex: 10
        }}
        aria-label="Previous Slide"
      >
        ‹
      </button>

      <button
        onClick={handleNext}
        className="position-absolute top-50 end-0 translate-middle-y btn btn-sm rounded-circle m-2 m-md-3 d-flex align-items-center justify-content-center"
        style={{
          width: '38px',
          height: '38px',
          background: 'rgba(0, 0, 0, 0.6)',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.2)',
          zIndex: 10
        }}
        aria-label="Next Slide"
      >
        ›
      </button>

      {/* Slide Indicators */}
      <div 
        className="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-1.5 overflow-x-auto px-3 max-w-100" 
        style={{ zIndex: 10 }}
      >
        {allSlides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => {
              setDirection(idx > currentIndex ? 1 : -1);
              setCurrentIndex(idx);
            }}
            style={{
              width: currentIndex === idx ? '24px' : '8px',
              height: '8px',
              borderRadius: '4px',
              background: currentIndex === idx ? 'var(--accent-gold)' : 'rgba(255, 255, 255, 0.4)',
              border: 'none',
              transition: 'all 0.3s ease',
              padding: 0,
              cursor: 'pointer'
            }}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default MovieSlider;
