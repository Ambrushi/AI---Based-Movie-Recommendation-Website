import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Badge, Button, Spinner, Alert } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { useMovieDetails } from '../hooks/useMovies';

// Base catalog mapping to translate local ID integers into search titles
const BASE_CATALOG = [
  { id: "1", title: "Interstellar", imdbId: "tt1135830", trailerUrl: "https://www.youtube.com/embed/zSWdZAto3nY", watchProviders: ["Prime Video", "Apple TV"], isTheatrical: false },
  { id: "2", title: "Oppenheimer", imdbId: "tt15398776", trailerUrl: "https://www.youtube.com/embed/uYPbbksJxIg", watchProviders: ["Apple TV", "BookMyShow"], isTheatrical: false },
  { id: "3", title: "Avatar: The Way of Water", imdbId: "tt1630029", trailerUrl: "https://www.youtube.com/embed/d9MyW72ELq0", watchProviders: ["Disney+", "Apple TV"], isTheatrical: true },
  { id: "4", title: "Jawan", imdbId: "tt15097426", trailerUrl: "https://www.youtube.com/embed/COv527yNh_8", watchProviders: ["Netflix"], isTheatrical: false },
  { id: "5", title: "3 Idiots", imdbId: "tt1187043", trailerUrl: "https://www.youtube.com/embed/K0eDlFX9GMc", watchProviders: ["Prime Video", "Netflix"], isTheatrical: false },
  { id: "6", title: "RRR", imdbId: "tt8178696", trailerUrl: "https://www.youtube.com/embed/NgBoMJy386M", watchProviders: ["Netflix", "ZEE5"], isTheatrical: false },
  { id: "7", title: "Kantara", imdbId: "tt21609590", trailerUrl: "https://www.youtube.com/embed/8QQSao-aHwQ", watchProviders: ["Netflix", "Prime Video"], isTheatrical: false },
  { id: "14", title: "Sairat", imdbId: "tt5560942", trailerUrl: "https://www.youtube.com/embed/wz7VrnJdG28", watchProviders: ["ZEE5"], isTheatrical: false },
  { id: "15", title: "Court", imdbId: "tt3716068", trailerUrl: "https://www.youtube.com/embed/14S8SaeWnQI", watchProviders: ["Netflix"], isTheatrical: false }
];

export const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movieData, setMovieData] = useState(null);
  
  // Resolve base parameters
  const baseMovie = BASE_CATALOG.find(m => String(m.id) === String(id));
  const queryImdbId = baseMovie ? baseMovie.imdbId : (id.startsWith('tt') ? id : null);
  const queryTitle = baseMovie ? baseMovie.title : (!id.startsWith('tt') && !id.includes('-') ? decodeURIComponent(id) : null);

  // 1. Fetch live OMDb data via TanStack Query Custom Hook
  const { 
    data: omdbData, 
    isLoading: loadingOmdb, 
    error: errorOmdb,
    refetch 
  } = useMovieDetails(queryImdbId, queryTitle);

  // 2. Fetch from Jikan (Anime) or TVmaze (Series) if ID prefix matches
  const [liveSpecial, setLiveSpecial] = useState(null);
  const [loadingSpecial, setLoadingSpecial] = useState(false);

  useEffect(() => {
    if (id.startsWith('anime-')) {
      setLoadingSpecial(true);
      const cleanId = id.replace('anime-', '');
      fetch(`https://api.jikan.moe/v4/anime/${cleanId}`)
        .then(res => res.json())
        .then(result => {
          const item = result.data;
          setLiveSpecial({
            title: item.title_english || item.title,
            posterUrl: item.images?.jpg?.large_image_url || "",
            rating: item.score || 8.0,
            releaseYear: item.aired?.prop?.from?.year || 2023,
            genres: item.genres?.map(g => g.name) || ["Anime"],
            duration: item.episodes ? `${item.episodes} Episodes` : "Movie",
            watchProviders: ["Crunchyroll", "Netflix"],
            isTheatrical: item.type === "Movie",
            director: "Various",
            cast: ["Anime Cast"],
            trailerUrl: item.trailer?.embed_url || "",
            overview: item.synopsis || "Plot details are loading."
          });
        })
        .catch(err => console.error(err))
        .finally(() => setLoadingSpecial(false));
    } else if (id.startsWith('series-')) {
      setLoadingSpecial(true);
      const cleanId = id.replace('series-', '');
      fetch(`https://api.tvmaze.com/shows/${cleanId}`)
        .then(res => res.json())
        .then(item => {
          setLiveSpecial({
            title: item.name,
            posterUrl: item.image?.medium || item.image?.original || "",
            rating: item.rating?.average || 8.5,
            releaseYear: item.premiered ? new Date(item.premiered).getFullYear() : 2022,
            genres: item.genres || ["Drama"],
            duration: `${item.runtime || 60} min`,
            watchProviders: ["Netflix", "Prime Video"],
            isTheatrical: false,
            director: "Various",
            cast: ["Cast Credits"],
            trailerUrl: "",
            overview: item.summary ? item.summary.replace(/<[^>]*>/g, '') : "Overview summary details."
          });
        })
        .catch(err => console.error(err))
        .finally(() => setLoadingSpecial(false));
    }
  }, [id]);

  useEffect(() => {
    if (omdbData) {
      setMovieData({
        title: omdbData.Title,
        posterUrl: omdbData.Poster !== "N/A" ? omdbData.Poster : "",
        rating: omdbData.imdbRating !== "N/A" ? parseFloat(omdbData.imdbRating) : 8.0,
        releaseYear: omdbData.Year,
        genres: omdbData.Genre !== "N/A" ? omdbData.Genre.split(', ') : ["Movie"],
        duration: omdbData.Runtime,
        watchProviders: baseMovie ? baseMovie.watchProviders : ["Netflix"],
        isTheatrical: baseMovie ? baseMovie.isTheatrical : false,
        director: omdbData.Director,
        cast: omdbData.Actors !== "N/A" ? omdbData.Actors.split(', ') : ["Unknown"],
        trailerUrl: baseMovie ? baseMovie.trailerUrl : "",
        overview: omdbData.Plot !== "N/A" ? omdbData.Plot : "No description available."
      });
    } else if (liveSpecial) {
      setMovieData(liveSpecial);
    }
  }, [omdbData, liveSpecial, baseMovie]);

  const getBookingLink = (movieTitle) => {
    return `https://www.google.com/search?q=book+tickets+for+${encodeURIComponent(movieTitle)}+showtimes`;
  };

  const isLoading = loadingOmdb || loadingSpecial;

  if (isLoading) {
    return (
      <div className="min-h-screen d-flex align-items-center justify-content-center" style={{ background: 'var(--bg-primary)' }}>
        <Spinner animation="border" variant="warning" />
      </div>
    );
  }

  if (errorOmdb) {
    return (
      <div className="min-h-screen d-flex flex-column align-items-center justify-content-center py-5" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <Alert variant="danger" className="text-center rounded-4 border-0 py-3 px-4 shadow-sm" style={{ maxWidth: '400px', background: 'rgba(239, 68, 68, 0.12)', color: 'var(--accent-red)' }}>
          <Alert.Heading className="fs-5 fw-bold mb-2">Connection Timeout</Alert.Heading>
          <p className="mb-3 small text-white-50">{errorOmdb.message}</p>
          <Button onClick={refetch} variant="danger" size="sm" className="rounded-pill px-3">
            🔄 Retry Connection
          </Button>
        </Alert>
        <Button onClick={() => navigate('/')} variant="outline-secondary" className="mt-3 rounded-pill">
          Go Back Home
        </Button>
      </div>
    );
  }

  if (!movieData) {
    return (
      <div className="min-h-screen text-center py-5" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <h2>Movie Not Found</h2>
        <Button onClick={() => navigate('/')} variant="warning" className="mt-3 rounded-pill">Go Back Home</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-5" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <Container>
        {/* Back navigation */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-4"
        >
          <Button 
            onClick={() => navigate('/')} 
            variant="outline-secondary" 
            className="rounded-pill px-4"
          >
            ← Back to Home
          </Button>
        </motion.div>

        {/* Video Trailer Panel */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="ratio ratio-16x9 w-100 rounded-4 overflow-hidden mb-5 shadow-lg border border-secondary border-opacity-10" 
          style={{ background: '#000' }}
        >
          {movieData.trailerUrl ? (
            <iframe
              src={movieData.trailerUrl}
              title={`${movieData.title} Trailer`}
              allowFullScreen
              style={{ border: 0 }}
            />
          ) : (
            <div className="d-flex flex-column align-items-center justify-content-center text-center p-4">
              <span style={{ fontSize: '4rem' }}>🎬</span>
              <p className="text-muted mt-3">Trailer not available yet</p>
            </div>
          )}
        </motion.div>

        {/* Content Grid Details */}
        <Row className="gy-4">
          <Col xs={12} md={4} className="text-center text-md-start">
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              src={movieData.posterUrl || 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80'} 
              alt={`${movieData.title} poster`}
              className="img-fluid rounded-4 shadow-lg w-100"
              style={{
                maxHeight: '450px',
                objectFit: 'cover',
                border: '1px solid var(--card-border)'
              }}
            />
          </Col>

          <Col xs={12} md={8}>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                <Badge bg="warning" text="dark" className="fw-bold px-2 py-1 fs-6" style={{ background: 'var(--accent-gold)' }}>
                  ★ {Number(movieData.rating).toFixed(1)}
                </Badge>
                <span className="text-muted">{movieData.releaseYear} • {movieData.duration || "Feature"}</span>
                {movieData.isTheatrical && (
                  <span className="badge bg-info text-dark" style={{ fontSize: '0.8rem' }}>
                    <span className="pulse-indicator me-1"></span> In Theaters
                  </span>
                )}
              </div>

              <h1 className="display-4 fw-bold mb-3" style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>{movieData.title}</h1>
              
              <div className="d-flex flex-wrap gap-2 mb-4">
                {movieData.genres.map((genre) => (
                  <Badge key={genre} bg="none" className="border border-secondary border-opacity-50 text-secondary px-3 py-2 rounded-pill">
                    {genre
                  }</Badge>
                ))}
              </div>

              <p className="lead text-secondary" style={{ lineHeight: '1.8' }}>{movieData.overview}</p>

              <hr className="border-secondary border-opacity-25 my-4" />

              <div className="fs-5 mb-2">
                <span className="text-muted fw-semibold">Director: </span>
                <span style={{ color: 'var(--text-primary)' }}>{movieData.director}</span>
              </div>

              <div className="fs-5 mb-4">
                <span className="text-muted fw-semibold">Cast: </span>
                <span style={{ color: 'var(--text-primary)' }}>{movieData.cast.join(', ') || "Unknown"}</span>
              </div>

              {/* Streaming providers */}
              {movieData.watchProviders && movieData.watchProviders.length > 0 && (
                <div className="mb-4">
                  <span className="text-muted d-block mb-2" style={{ fontSize: '0.9rem' }}>Where to stream:</span>
                  <div className="d-flex flex-wrap gap-2">
                    {movieData.watchProviders.map((provider) => (
                      <Badge key={provider} bg="none" className="fs-6 py-2 px-3" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--card-border)' }}>
                        {provider}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Booking Actions */}
              {movieData.isTheatrical && (
                <Button 
                  variant="warning" 
                  href={getBookingLink(movieData.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-100 py-3 fw-bold text-dark rounded-pill fs-5 mt-4"
                  style={{ background: 'var(--accent-gold)', border: 'none', boxShadow: 'var(--glow-effect)' }}
                >
                  🎟️ Buy Tickets Now (Showtimes)
                </Button>
              )}
            </motion.div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default MovieDetails;
