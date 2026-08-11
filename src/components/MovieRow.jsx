import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MovieCard from './MovieCard';

export const MovieRow = ({ 
  title, 
  movies, 
  onMovieClick, 
  isSpecial = false,
  categoryClass = '',
  category = ''
}) => {
  const rowRef = useRef(null);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth * 0.75 
        : scrollLeft + clientWidth * 0.75;
      
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  // Smooth continuous auto-scrolling (disabled on mobile for native touch performance)
  useEffect(() => {
    if (isMobile || !isAutoScrolling || !rowRef.current || movies.length === 0) return;

    let animationId;
    let lastTime = performance.now();
    const speed = 0.35; // Pixels per millisecond

    const step = (time) => {
      if (!rowRef.current) return;
      const delta = time - lastTime;
      lastTime = time;

      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      
      if (scrollLeft + clientWidth >= scrollWidth - 2) {
        rowRef.current.scrollLeft = 0;
      } else {
        rowRef.current.scrollLeft += speed * delta;
      }

      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationId);
  }, [isAutoScrolling, movies, isMobile]);

  return (
    <section 
      className={`category-row-wrapper ${categoryClass}`}
      onMouseEnter={() => setIsAutoScrolling(false)}
      onMouseLeave={() => setIsAutoScrolling(true)}
      onTouchStart={() => setIsAutoScrolling(false)}
    >
      <div className="category-row-content">
        {/* Row Header */}
        <div className="d-flex align-items-center justify-content-between mb-2.5 px-2 px-md-3">
          <h3 
            className="fs-5 fs-md-4 m-0" 
            style={{ 
              color: 'var(--text-primary)', 
              fontWeight: '700',
              fontFamily: 'var(--font-sans)',
              borderLeft: isSpecial ? '4px solid var(--accent-teal)' : '4px solid var(--accent-gold)',
              paddingLeft: '10px'
            }}
          >
            {title}
            {isSpecial && (
              <span 
                className="badge ms-2" 
                style={{ 
                  background: 'linear-gradient(135deg, var(--accent-teal) 0%, var(--accent-gold) 100%)',
                  color: '#fff',
                  fontSize: '0.65rem',
                  verticalAlign: 'middle'
                }}
              >
                Otaku Fav 🔥
              </span>
            )}
          </h3>
          
          {/* Row Scroll Controls */}
          <div className="d-flex gap-1.5">
            <button
              onClick={() => scroll('left')}
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: '32px',
                height: '32px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
              aria-label={`Scroll ${title} left`}
            >
              ‹
            </button>
            <button
              onClick={() => scroll('right')}
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: '32px',
                height: '32px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
              aria-label={`Scroll ${title} right`}
            >
              ›
            </button>
          </div>
        </div>

        {/* Movies Row Container */}
        <div
          ref={rowRef}
          className="d-flex gap-3 gap-md-4 overflow-x-auto pb-3 px-2 px-md-3"
          style={{
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {movies.map((movie, idx) => {
            const floatDelayClass = `card-delay-${(idx % 4) + 1}`;
            return (
              <div 
                key={movie.id} 
                className={`animate-card-float ${floatDelayClass}`}
                style={{ 
                  flex: '0 0 auto',
                  width: 'calc(45vw - 16px)',
                  maxWidth: '220px',
                  minWidth: '150px',
                  scrollSnapAlign: 'start'
                }}
              >
                <MovieCard 
                  movie={movie} 
                  onClick={() => onMovieClick(movie)} 
                  category={category}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default MovieRow;

