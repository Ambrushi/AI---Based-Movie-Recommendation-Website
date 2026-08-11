import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Alert, Spinner, Button } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../store/themeStore';
import ThemeToggle from '../components/ThemeToggle';
import MovieCard from '../components/MovieCard';
import MovieSlider from '../components/MovieSlider';
import MovieRow from '../components/MovieRow';
import MovieGPT from '../components/MovieGPT';
import Navbar from '../components/Navbar';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Custom Hooks for TanStack Query

import { 
  useTrendingMovies, 
  useUpcomingMovies, 
  usePlatformMovies,
  useIndianRegionalMovies
} from '../hooks/useMovies';

// Offline static fallback data for when APIs fail
const OFFLINE_ANIME = [
  {
    id: "anime-1",
    title: "Demon Slayer: Mugen Train",
    posterUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80",
    rating: 8.2,
    releaseYear: 2020,
    genres: ["Anime", "Action", "Fantasy"],
    duration: "1h 57m",
    watchProviders: ["Crunchyroll", "Netflix"],
    isTheatrical: true
  }
];

const CATEGORY_TABS = ["All", "Upcoming", "Hollywood", "Bollywood", "South Cinema", "Web Series (OTT)", "Watchlist", "MovieGPT 🤖"];

export const Home = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeRegion, setActiveRegion] = useState("US");
  
  // Advanced Filter Panel States
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedDuration, setSelectedDuration] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [selectedYear, setSelectedYear] = useState("");
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  const { watchlist } = useThemeStore();

  // 1. Hollywood: Trending in active region from Watchmode
  const { 
    data: hollywood = [], 
    isLoading: loadingHollywood, 
    error: errorHollywood, 
    refetch: refetchHollywood 
  } = useTrendingMovies(activeRegion, 'movie');

  // 2. Upcoming: Upcoming theatrical and OTT titles
  const { 
    data: upcoming = [], 
    isLoading: loadingUpcoming, 
    error: errorUpcoming, 
    refetch: refetchUpcoming 
  } = useUpcomingMovies(activeRegion);

  // 3. Bollywood: Fetch popular Hindi movies directly from OMDb API
  const {
    data: bollywood = [],
    isLoading: loadingBollywood,
    error: errorBollywood,
    refetch: refetchBollywood
  } = useIndianRegionalMovies('hindi', '2024');

  // 4. South Cinema: Fetch popular Telugu action movies directly from OMDb API
  const {
    data: southCinema = [],
    isLoading: loadingSouth,
    error: errorSouth,
    refetch: refetchSouth
  } = useIndianRegionalMovies('telugu', '2024');

  // 5. OTT Web Series (Netflix - Source ID 203)
  const { 
    data: webSeries = [], 
    isLoading: loadingSeries, 
    error: errorSeries, 
    refetch: refetchSeries 
  } = usePlatformMovies(203, activeRegion);

  // Loading States Aggregator
  const isGlobalLoading = loadingHollywood || loadingUpcoming || loadingBollywood || loadingSouth || loadingSeries;

  // Error States Aggregator
  const hasGlobalError = errorHollywood || errorUpcoming || errorBollywood || errorSouth || errorSeries;

  // Refetch Handler
  const handleTryAgain = () => {
    refetchHollywood();
    refetchUpcoming();
    refetchBollywood();
    refetchSouth();
    refetchSeries();
  };

  // Combine lists for global search
  const allMoviesCombined = [
    ...hollywood,
    ...bollywood,
    ...southCinema,
    ...webSeries,
    ...upcoming
  ];

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    if (activeCategory === "Watchlist") {
      // Keep watchlist context
    } else {
      setActiveCategory("All");
    }
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedGenre("");
    setSelectedCountry("");
    setSelectedDuration("all");
    setMinRating(0);
    setSelectedYear("");
  };

  // Card click navigates using IMDb ID or encoded Movie Title (resolves details successfully)
  const handleCardClick = (movie) => {
    const routeId = movie.imdbId || encodeURIComponent(movie.title);
    navigate(`/movie/${routeId}`);
  };

  const getSearchedMovies = () => {
    let baseList = activeCategory === "Watchlist" ? watchlist : allMoviesCombined;

    // Filter duplicates
    const uniqueMap = new Map();
    baseList.forEach(m => {
      if (m && m.id) uniqueMap.set(m.id, m);
    });
    let list = Array.from(uniqueMap.values());

    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase();
      list = list.filter((movie) => {
        const titleMatch = movie.title && movie.title.toLowerCase().includes(query);
        const genreMatch = movie.genres && movie.genres.some(g => g.toLowerCase().includes(query));
        const directorMatch = movie.director && movie.director.toLowerCase().includes(query);
        return titleMatch || genreMatch || directorMatch;
      });
    }

    if (selectedGenre !== "") {
      list = list.filter((movie) =>
        movie.genres && movie.genres.some(g => g.toLowerCase() === selectedGenre.toLowerCase())
      );
    }

    if (selectedCountry !== "") {
      list = list.filter((movie) =>
        movie.country && movie.country.toLowerCase().includes(selectedCountry.toLowerCase())
      );
    }

    if (selectedDuration !== "all") {
      list = list.filter((movie) => {
        if (!movie.duration) return false;
        let mins = 120;
        const matches = movie.duration.match(/(\d+)\s*min/);
        if (matches) {
          mins = parseInt(matches[1]);
        } else if (movie.duration.includes('h')) {
          const hrMatch = movie.duration.match(/(\d+)h/);
          const minMatch = movie.duration.match(/(\d+)m/);
          let hrs = hrMatch ? parseInt(hrMatch[1]) : 0;
          let m = minMatch ? parseInt(minMatch[1]) : 0;
          mins = (hrs * 60) + m;
        }

        if (selectedDuration === "short") return mins < 90;
        if (selectedDuration === "medium") return mins >= 90 && mins <= 150;
        if (selectedDuration === "long") return mins > 150;
        return true;
      });
    }

    if (minRating > 0) {
      list = list.filter((movie) => movie.rating && Number(movie.rating) >= minRating);
    }

    if (selectedYear !== "") {
      list = list.filter((movie) => {
        if (!movie.releaseYear) return false;
        const year = parseInt(movie.releaseYear);
        if (isNaN(year)) return false;
        if (selectedYear === "2025") return year === 2025;
        if (selectedYear === "2024") return year === 2024;
        if (selectedYear === "2023") return year === 2023;
        if (selectedYear === "2020s") return year >= 2020;
        if (selectedYear === "2010s") return year >= 2010 && year < 2020;
        return true;
      });
    }

    return list;
  };

  const searchedMovies = getSearchedMovies();
  const isAnyFilterActive = selectedGenre !== "" || selectedCountry !== "" || selectedDuration !== "all" || minRating > 0 || selectedYear !== "";
  const showCategories = searchTerm.trim() === "" && !isAnyFilterActive && activeCategory !== "Watchlist";

  return (
    <div className="d-flex flex-column min-vh-100" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Sticky Main Navigation Bar */}
      <Navbar 
        activeRegion={activeRegion} 
        setActiveRegion={setActiveRegion}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        watchlistCount={watchlist.length}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
      />

      {/* Header Banner */}
      <Header />

      {/* Hero Movie Slider */}
      {showCategories && (
        <Container className="mb-4 mb-md-5">
          <motion.section
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            aria-labelledby="featured-releases-title"
          >
            <MovieSlider region={activeRegion} />
          </motion.section>
        </Container>
      )}

      {/* Global Search & Category Controls */}
      <Container className="mb-4">
        <Row className="gy-3 align-items-center justify-content-between">
          {/* Active Browse Categories Tabs */}
          <Col xs={12} lg={7}>
            <div className="d-flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => { setActiveCategory(cat); handleClearFilters(); }}
                  className={`btn btn-sm rounded-pill px-3 py-1.5 ${activeCategory === cat ? "fw-semibold text-white" : ""}`}
                  style={{ 
                    fontSize: '0.82rem',
                    background: activeCategory === cat ? 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-teal) 100%)' : 'var(--bg-secondary)',
                    color: activeCategory === cat ? '#FFF' : 'var(--text-secondary)',
                    border: activeCategory === cat ? 'none' : '1px solid var(--card-border)'
                  }}
                >
                  {cat} {cat === "Watchlist" && watchlist.length > 0 && `(${watchlist.length})`}
                </button>
              ))}
            </div>
          </Col>
          
          <Col xs={12} lg={5}>
            <div className="d-flex gap-2">
              <div className="position-relative flex-grow-1">
                <span 
                  className="position-absolute translate-middle-y top-50" 
                  style={{ left: '16px', zIndex: 5, fontSize: '1rem', color: 'var(--text-muted)' }}
                  aria-hidden="true"
                >
                  🔍
                </span>
                <input
                  id="movie-search"
                  type="text"
                  placeholder="Search movies, anime, or directors..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="form-control w-100 search-input"
                  aria-label="Search all movies"
                />
              </div>
              <button
                onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                className="btn rounded-pill px-3 py-2 d-flex align-items-center gap-1.5 fw-semibold"
                style={{ 
                  fontSize: '0.85rem',
                  background: isFilterPanelOpen || isAnyFilterActive ? 'var(--accent-gold)' : 'var(--bg-secondary)',
                  color: isFilterPanelOpen || isAnyFilterActive ? '#fff' : 'var(--text-primary)',
                  border: isFilterPanelOpen || isAnyFilterActive ? 'none' : '1px solid var(--card-border)',
                  whiteSpace: 'nowrap'
                }}
              >
                <span>🎛️ Filters</span>
                {isAnyFilterActive && (
                  <span className="badge bg-danger rounded-circle text-white px-1.5 py-0.5" style={{ fontSize: '0.65rem' }}>✓</span>
                )}
              </button>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Advanced Collapsable Filter Panel */}
      <AnimatePresence>
        {isFilterPanelOpen && (
          <Container className="mb-4">
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="filter-panel-card overflow-hidden"
            >
              <Row className="g-3">
                {/* 1. Country Selector */}
                <Col xs={12} sm={6} md={3}>
                  <label htmlFor="country-select" className="filter-label">Region/Country</label>
                  <select
                    id="country-select"
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All Regions</option>
                    <option value="United States">United States</option>
                    <option value="India">India</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Japan">Japan</option>
                    <option value="South Korea">South Korea</option>
                    <option value="France">France</option>
                    <option value="Canada">Canada</option>
                  </select>
                </Col>

                {/* 2. Duration Selector */}
                <Col xs={12} sm={6} md={3}>
                  <label htmlFor="duration-select" className="filter-label">Duration</label>
                  <select
                    id="duration-select"
                    value={selectedDuration}
                    onChange={(e) => setSelectedDuration(e.target.value)}
                    className="filter-select"
                  >
                    <option value="all">All Durations</option>
                    <option value="short">Short (&lt; 90 min)</option>
                    <option value="medium">Medium (90 - 150 min)</option>
                    <option value="long">Long (&gt; 150 min)</option>
                  </select>
                </Col>

                {/* 3. Release Year Selector */}
                <Col xs={12} sm={6} md={3}>
                  <label htmlFor="year-select" className="filter-label">Release Year</label>
                  <select
                    id="year-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="filter-select"
                  >
                    <option value="">All Years</option>
                    <option value="2025">2025 releases</option>
                    <option value="2024">2024 releases</option>
                    <option value="2023">2023 releases</option>
                    <option value="2020s">2020s Decade</option>
                    <option value="2010s">2010s Decade</option>
                  </select>
                </Col>

                {/* 4. Min Rating Slider */}
                <Col xs={12} sm={6} md={3}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label htmlFor="rating-slider" className="filter-label m-0">Min Rating</label>
                    <span className="fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--accent-gold)' }}>
                      {minRating > 0 ? `★ ${minRating.toFixed(1)}` : 'All Ratings'}
                    </span>
                  </div>
                  <input
                    id="rating-slider"
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={minRating}
                    onChange={(e) => setMinRating(parseFloat(e.target.value))}
                    className="filter-range mt-2"
                  />
                </Col>

                {/* 5. Genres Pill Bar */}
                <Col xs={12}>
                  <label className="filter-label">Genres</label>
                  <div className="d-flex flex-wrap gap-1.5">
                    {["Action", "Adventure", "Comedy", "Drama", "Sci-Fi", "Thriller", "Horror", "Romance", "Fantasy", "Animation", "Anime"].map((genre) => (
                      <button
                        key={genre}
                        onClick={() => setSelectedGenre(selectedGenre === genre ? "" : genre)}
                        className={`filter-pill border-0 ${selectedGenre === genre ? 'active' : ''}`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                </Col>

                {/* 6. Active Filter Summary */}
                <Col xs={12} className="d-flex justify-content-between align-items-center border-top border-secondary border-opacity-10 pt-3 flex-wrap gap-2">
                  <div className="small text-secondary">
                    {isAnyFilterActive ? (
                      <span>Showing filtered catalog results matching selection.</span>
                    ) : (
                      <span>No active filters applied. All movies available.</span>
                    )}
                  </div>
                  {isAnyFilterActive && (
                    <button
                      onClick={handleClearFilters}
                      className="btn btn-sm btn-outline-danger rounded-pill px-3 py-1.5 fw-semibold"
                      style={{ fontSize: '0.75rem' }}
                    >
                      🧹 Clear Active Filters
                    </button>
                  )}
                </Col>
              </Row>
            </motion.div>
          </Container>
        )}
      </AnimatePresence>

      {/* Dynamic Catalog Section */}
      <Container className="mb-5">
        {/* Error Notification */}
        {hasGlobalError && (
          <Alert variant="danger" className="mb-4 rounded-4 border-0 py-3 px-4 shadow-sm" style={{ background: 'rgba(239, 68, 68, 0.12)', color: 'var(--accent-red)' }}>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <Alert.Heading className="fs-5 fw-bold mb-1">⚠️ Connection Warning</Alert.Heading>
                <p className="mb-0 small text-white-50">Some movie catalogs had connection timeouts.</p>
              </div>
              <Button onClick={handleTryAgain} variant="danger" size="sm" className="rounded-pill px-3 py-2 fw-semibold">
                🔄 Try Again
              </Button>
            </div>
          </Alert>
        )}

        {activeCategory === "MovieGPT 🤖" ? (
          <MovieGPT movies={allMoviesCombined} />
        ) : showCategories ? (
          <div className="category-sections">
            {/* 1. Upcoming Releases Row */}
            {(activeCategory === "All" || activeCategory === "Upcoming") && (
              loadingUpcoming ? (
                <div className="d-flex gap-3 align-items-center mb-5">
                  <Spinner animation="border" variant="info" size="sm" />
                  <span className="text-secondary">Loading Upcoming Releases...</span>
                </div>
              ) : upcoming.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <MovieRow 
                    title="Upcoming Movies & Series (2025 - 2026)" 
                    movies={upcoming} 
                    onMovieClick={handleCardClick}
                    isSpecial={true}
                    categoryClass="category-upcoming"
                    category="upcoming"
                  />
                </motion.div>
              ) : null
            )}

            {/* 2. Anime Row */}
            {(activeCategory === "All") && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5 }}
              >
                <MovieRow 
                  title="Anime Hub (Otaku Favorites)" 
                  movies={OFFLINE_ANIME} 
                  onMovieClick={handleCardClick}
                  categoryClass="category-anime"
                  category="anime"
                />
              </motion.div>
            )}

            {/* 3. Hollywood Rows */}
            {(activeCategory === "All" || activeCategory === "Hollywood") && (
              loadingHollywood ? (
                <div className="d-flex gap-3 align-items-center mb-5">
                  <Spinner animation="border" variant="warning" size="sm" />
                  <span className="text-secondary">Loading Hollywood Catalog...</span>
                </div>
              ) : hollywood.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <MovieRow 
                    title="Hollywood Movies & Blockbusters" 
                    movies={hollywood} 
                    onMovieClick={handleCardClick}
                    categoryClass="category-hollywood"
                    category="hollywood"
                  />
                </motion.div>
              ) : null
            )}

            {/* 4. Bollywood Row */}
            {(activeCategory === "All" || activeCategory === "Bollywood") && (
              loadingBollywood ? (
                <div className="d-flex gap-3 align-items-center mb-5">
                  <Spinner animation="border" variant="info" size="sm" />
                  <span className="text-secondary">Loading Bollywood Cinema...</span>
                </div>
              ) : bollywood.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <MovieRow 
                    title="Bollywood Hits" 
                    movies={bollywood} 
                    onMovieClick={handleCardClick}
                    categoryClass="category-bollywood"
                    category="bollywood"
                  />
                </motion.div>
              ) : null
            )}

            {/* 5. South Indian Cinema Row */}
            {(activeCategory === "All" || activeCategory === "South Cinema") && (
              loadingSouth ? (
                <div className="d-flex gap-3 align-items-center mb-5">
                  <Spinner animation="border" variant="info" size="sm" />
                  <span className="text-secondary">Loading South Indian Blockbusters...</span>
                </div>
              ) : southCinema.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <MovieRow 
                    title="South Indian Cinema" 
                    movies={southCinema} 
                    onMovieClick={handleCardClick}
                    categoryClass="category-south"
                    category="south"
                  />
                </motion.div>
              ) : null
            )}

            {/* 6. Live OTT Web Series Row */}
            {(activeCategory === "All" || activeCategory === "Web Series (OTT)") && (
              loadingSeries ? (
                <div className="d-flex gap-3 align-items-center mb-5">
                  <Spinner animation="border" variant="danger" size="sm" />
                  <span className="text-secondary">Loading OTT Web Series...</span>
                </div>
              ) : webSeries.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5 }}
                >
                  <MovieRow 
                    title="Trending Web Series (OTT)" 
                    movies={webSeries} 
                    onMovieClick={handleCardClick}
                    categoryClass="category-ott"
                    category="ott"
                  />
                </motion.div>
              ) : null
            )}
          </div>
        ) : (
          /* Show Grid Layout for Search / Watchlist View */
          <section aria-labelledby="discover-heading">
            <header className="mb-4">
              <h2 id="discover-heading" style={{ color: 'var(--text-primary)', fontWeight: '600' }}>
                {activeCategory === "Watchlist" ? "My Watchlist" : "Search Results"}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                {activeCategory === "Watchlist" 
                  ? "Manage your bookmarked cinematic releases." 
                  : `Showing results for "${searchTerm}"`
                }
              </p>
            </header>

            <AnimatePresence mode="wait">
              {searchedMovies.length === 0 ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-5 rounded-4 glass-panel border border-secondary border-opacity-10"
                >
                  <span style={{ fontSize: '3rem' }} className="d-block mb-3" aria-hidden="true">🎬</span>
                  <h3 className="fs-5 fw-semibold" style={{ color: 'var(--text-primary)' }}>No Movies Found</h3>
                  <p className="text-secondary mx-auto mt-2" style={{ maxWidth: '400px', fontSize: '0.9rem' }}>
                    {activeCategory === "Watchlist" 
                      ? "Your watchlist is empty. Add movies using the bookmark ribbons!"
                      : "Try another query or browse our pre-selected categories."
                    }
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="search-grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Row className="g-3 g-md-4">
                    {searchedMovies.map((movie) => (
                      <Col key={movie.id} xs={6} sm={4} lg={3}>
                        <MovieCard movie={movie} onClick={() => handleCardClick(movie)} />
                      </Col>
                    ))}
                  </Row>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
      </Container>

      {/* Footer Section */}
      <Footer setActiveCategory={setActiveCategory} />
    </div>
  );
};

export default Home;


