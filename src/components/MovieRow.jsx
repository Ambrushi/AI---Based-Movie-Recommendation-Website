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

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' 
        ? scrollLeft - clientWidth * 0.75 
        : scrollLeft + clientWidth * 0.75;
      
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  // Smooth continuous auto-scrolling
  useEffect(() => {
    if (!isAutoScrolling || !rowRef.current || movies.length === 0) return;

    let animationId;
    let lastTime = performance.now();
    const speed = 0.4; // Pixels per millisecond

    const step = (time) => {
      if (!rowRef.current) return;
      const delta = time - lastTime;
      lastTime = time;

      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      
      // If reached the end, reset back to start smoothly
      if (scrollLeft + clientWidth >= scrollWidth - 2) {
        rowRef.current.scrollLeft = 0;
      } else {
        rowRef.current.scrollLeft += speed * delta;
      }

      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationId);
  }, [isAutoScrolling, movies]);

  return (
    <section 
      className={`category-row-wrapper ${categoryClass}`}
      onMouseEnter={() => setIsAutoScrolling(false)}
      onMouseLeave={() => setIsAutoScrolling(true)}
    >
      <div className="category-row-content">
        {/* Row Header */}
        <div className="d-flex align-items-center justify-content-between mb-3 px-3">
          <h3 
            className="fs-4 m-0" 
            style={{ 
              color: 'var(--text-primary)', 
              fontWeight: '700',
              fontFamily: 'var(--font-sans)',
              borderLeft: isSpecial ? '4px solid var(--accent-teal)' : '4px solid var(--accent-gold)',
              paddingLeft: '12px'
            }}
          >
            {title}
            {isSpecial && (
              <span 
                className="badge ms-2" 
                style={{ 
                  background: 'linear-gradient(135deg, var(--accent-teal) 0%, #00d2ff 100%)',
                  color: '#000',
                  fontSize: '0.7rem',
                  verticalAlign: 'middle'
                }}
              >
                Otaku Fav 🔥
              </span>
            )}
          </h3>
          
          {/* Row Scroll Navigation Controls */}
          <div className="d-flex gap-2">
            <button
              onClick={() => scroll('left')}
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center animate-hover"
              style={{
                width: '32px',
                height: '32px',
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'var(--transition-snappy)'
              }}
              aria-label={`Scroll ${title} left`}
            >
              ‹
            </button>
            <button
              onClick={() => scroll('right')}
              className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center animate-hover"
              style={{
                width: '32px',
                height: '32px',
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                transition: 'var(--transition-snappy)'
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
          className="d-flex gap-4 overflow-x-auto pb-3 px-3"
          style={{
            scrollSnapType: isAutoScrolling ? 'none' : 'x mandatory',
            scrollbarWidth: 'none', // Hide standard firefox scrollbar
            msOverflowStyle: 'none', // Hide IE scrollbar
          }}
        >
          {/* Webkit scrollbar override inside the row */}
          <style>{`
            div::-webkit-scrollbar {
              display: none;
            }
          `}</style>

          {movies.map((movie, idx) => {
            // Assign a staggered float delay (1-4)
            const floatDelayClass = `card-delay-${(idx % 4) + 1}`;
            return (
              <div 
                key={movie.id} 
                className={`animate-card-float ${floatDelayClass}`}
                style={{ 
                  minWidth: '260px', 
                  maxWidth: '260px',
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
