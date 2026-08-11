import React, { useState, useRef, useEffect } from 'react';
import { Row, Col, Spinner } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import MovieCard from './MovieCard';

const GPT_SUGGESTIONS = [
  "Recommend some comedy movies",
  "Suggest highly rated Bollywood hits",
  "Show me short action movies",
  "I want to watch sci-fi or anime blockbusters"
];

const LOCAL_FALLBACK_MOVIES = [
  {
    id: "fb-1",
    title: "Deadpool & Wolverine",
    posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80",
    rating: 8.0,
    releaseYear: 2024,
    genres: ["Action", "Comedy", "Sci-Fi"],
    duration: "2h 7m",
    director: "Shawn Levy",
    overview: "A listless Wade Wilson toils in civilian life. His efforts to fit in as a commoner have failed. When his homeworld faces an existential threat, Wade must reluctantly suit-up again with an even more reluctant Wolverine.",
    watchProviders: ["Disney+"],
    country: "United States"
  },
  {
    id: "fb-2",
    title: "Inside Out 2",
    posterUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80",
    rating: 7.8,
    releaseYear: 2024,
    genres: ["Animation", "Comedy", "Family", "Adventure"],
    duration: "1h 36m",
    director: "Kelsey Mann",
    overview: "Teenager Riley's mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions! Joy, Sadness, Anger, Fear and Disgust aren't sure how to feel when Anxiety shows up.",
    watchProviders: ["Disney+"],
    country: "United States"
  },
  {
    id: "fb-3",
    title: "Demon Slayer: Mugen Train",
    posterUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80",
    rating: 8.2,
    releaseYear: 2020,
    genres: ["Anime", "Action", "Fantasy"],
    duration: "1h 57m",
    director: "Haruo Sotozaki",
    overview: "Tanjiro Kamado and his companions from the Demon Slayer Corps accompany Kyojuro Rengoku, the Flame Hashira, to investigate a mysterious series of disappearances occurring inside a train.",
    watchProviders: ["Crunchyroll", "Netflix"],
    country: "Japan"
  },
  {
    id: "fb-4",
    title: "Dune: Part Two",
    posterUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
    rating: 8.6,
    releaseYear: 2024,
    genres: ["Sci-Fi", "Adventure", "Drama"],
    duration: "2h 46m",
    director: "Denis Villeneuve",
    overview: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future.",
    watchProviders: ["Max", "Prime Video"],
    country: "United States"
  },
  {
    id: "fb-5",
    title: "Jawan",
    posterUrl: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?auto=format&fit=crop&w=600&q=80",
    rating: 7.0,
    releaseYear: 2023,
    genres: ["Action", "Thriller"],
    duration: "2h 49m",
    director: "Atlee",
    overview: "A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society. Starring Shah Rukh Khan.",
    watchProviders: ["Netflix"],
    country: "India"
  },
  {
    id: "fb-6",
    title: "3 Idiots",
    posterUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=80",
    rating: 8.4,
    releaseYear: 2009,
    genres: ["Comedy", "Drama"],
    duration: "2h 50m",
    director: "Rajkumar Hirani",
    overview: "Two friends are searching for their long lost companion. They revisit their college days and recall the memories of their friend who inspired them to think differently, even as the rest of the world called them idiots.",
    watchProviders: ["Netflix", "Prime Video"],
    country: "India"
  },
  {
    id: "fb-7",
    title: "Kalki 2898 AD",
    posterUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80",
    rating: 7.6,
    releaseYear: 2024,
    genres: ["Sci-Fi", "Action", "Fantasy"],
    duration: "3h 0m",
    director: "Nag Ashwin",
    overview: "A modern avatar of Vishnu, a Hindu god, is believed to have descended to Earth to protect the world from evil forces in a futuristic cyberpunk world.",
    watchProviders: ["Netflix", "Prime Video"],
    country: "India"
  },
  {
    id: "fb-8",
    title: "Spirited Away",
    posterUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80",
    rating: 8.6,
    releaseYear: 2001,
    genres: ["Anime", "Fantasy", "Adventure"],
    duration: "2h 5m",
    director: "Hayao Miyazaki",
    overview: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    watchProviders: ["Netflix", "Max"],
    country: "Japan"
  },
  {
    id: "fb-9",
    title: "Superbad",
    posterUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80",
    rating: 7.6,
    releaseYear: 2007,
    genres: ["Comedy"],
    duration: "1h 53m",
    director: "Greg Mottola",
    overview: "Two co-dependent high school seniors are forced to deal with separation anxiety after their plan to stage a booze-soaked party goes awry.",
    watchProviders: ["Netflix"],
    country: "United States"
  },
  {
    id: "fb-10",
    title: "The Hangover",
    posterUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
    rating: 7.7,
    releaseYear: 2009,
    genres: ["Comedy"],
    duration: "1h 40m",
    director: "Todd Phillips",
    overview: "Three buddies wake up from a bachelor party in Las Vegas, with no memory of the previous night and the bachelor missing. They make their way around the city in order to find their friend before his wedding.",
    watchProviders: ["Netflix", "Max"],
    country: "United States"
  }
];

export const MovieGPT = ({ movies = [] }) => {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I am MovieGPT 🤖. Tell me what kind of cinematic experience you are looking for today, and I'll scour the catalogs to recommend the perfect matches!"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [suggestedMovies, setSuggestedMovies] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Client-side rule NLP matcher
  const parsePromptAndFilter = (prompt) => {
    const p = prompt.toLowerCase();

    // 1. Detect Genres
    const genres = [];
    if (p.includes("comedy") || p.includes("funny") || p.includes("humor")) genres.push("comedy");
    if (p.includes("action") || p.includes("fight") || p.includes("thrill")) genres.push("action");
    if (p.includes("drama") || p.includes("emotional")) genres.push("drama");
    if (p.includes("sci-fi") || p.includes("science fiction") || p.includes("space")) genres.push("sci-fi");
    if (p.includes("horror") || p.includes("scary") || p.includes("creepy")) genres.push("horror");
    if (p.includes("romance") || p.includes("love") || p.includes("romantic")) genres.push("romance");
    if (p.includes("anime") || p.includes("otaku") || p.includes("slayer") || p.includes("spirited")) genres.push("anime");
    if (p.includes("fantasy") || p.includes("magic")) genres.push("fantasy");
    if (p.includes("adventure") || p.includes("journey")) genres.push("adventure");
    if (p.includes("animation") || p.includes("animated")) genres.push("animation");

    // 2. Detect Regions/Languages
    let region = "";
    if (p.includes("bollywood") || p.includes("hindi") || p.includes("india")) region = "india";
    else if (p.includes("south") || p.includes("telugu") || p.includes("tamil")) region = "telugu";
    else if (p.includes("hollywood") || p.includes("english") || p.includes("american") || p.includes("us") || p.includes("global")) region = "english";

    // 3. Detect Duration
    let duration = ""; // "short", "long"
    if (p.includes("short") || p.includes("under 90") || p.includes("quick") || p.includes("less than 90") || p.includes("under 100") || p.includes("under 2 hours")) {
      duration = "short";
    } else if (p.includes("long") || p.includes("longer") || p.includes("over 150") || p.includes("series") || p.includes("show")) {
      duration = "long";
    }

    // 4. Detect Rating preference
    let highRating = false;
    if (p.includes("high") || p.includes("best") || p.includes("top") || p.includes("above 8") || p.includes("greatest") || p.includes("highly")) {
      highRating = true;
    }

    // 5. Detect Year
    let targetYear = "";
    const yearMatch = p.match(/\b(201\d|202\d)\b/);
    if (yearMatch) {
      targetYear = yearMatch[1];
    }

    // Execute matching algorithm
    const uniqueMap = new Map();
    // Pre-populate with high quality local movies
    LOCAL_FALLBACK_MOVIES.forEach(m => uniqueMap.set(m.id, m));
    // Merge with external movies passed in
    movies.forEach(m => {
      if (m && m.id) uniqueMap.set(m.id, m);
    });
    let list = Array.from(uniqueMap.values());

    // Apply filtering
    let matched = list.filter((m) => {
      // Genre filter
      let genreMatch = true;
      if (genres.length > 0) {
        genreMatch = m.genres && m.genres.some(g => genres.includes(g.toLowerCase()));
      }

      // Region/Language filter
      let regionMatch = true;
      if (region !== "") {
        if (region === "india") {
          regionMatch = (m.country && m.country.toLowerCase().includes("india")) || (m.genres && m.genres.some(g => g.toLowerCase() === "bollywood"));
        } else if (region === "telugu") {
          regionMatch = (m.country && m.country.toLowerCase().includes("india"));
        } else if (region === "english") {
          regionMatch = !m.country || (m.country && (m.country.toLowerCase().includes("usa") || m.country.toLowerCase().includes("united states") || m.country.toLowerCase().includes("united kingdom") || m.country.toLowerCase().includes("uk") || m.country.toLowerCase().includes("japan")));
        }
      }

      // Duration filter
      let durationMatch = true;
      if (duration !== "" && m.duration) {
        let mins = 120;
        const matches = m.duration.match(/(\d+)\s*min/);
        if (matches) {
          mins = parseInt(matches[1]);
        } else if (m.duration.includes('h')) {
          const hrMatch = m.duration.match(/(\d+)h/);
          const minMatch = m.duration.match(/(\d+)m/);
          let hrs = hrMatch ? parseInt(hrMatch[1]) : 0;
          let minVal = minMatch ? parseInt(minMatch[1]) : 0;
          mins = (hrs * 60) + minVal;
        }

        if (duration === "short") durationMatch = mins < 125;
        if (duration === "long") durationMatch = mins > 140;
      }

      // Rating filter
      let ratingMatch = true;
      if (highRating && m.rating) {
        ratingMatch = Number(m.rating) >= 7.5;
      }

      // Year filter
      let yearMatchVal = true;
      if (targetYear !== "" && m.releaseYear) {
        yearMatchVal = String(m.releaseYear).includes(targetYear);
      }

      return genreMatch && regionMatch && durationMatch && ratingMatch && yearMatchVal;
    });

    // If zero matches, fall back to best keyword overlap
    if (matched.length === 0) {
      matched = list.filter(m => 
        m.title.toLowerCase().split(" ").some(word => word.length > 3 && p.includes(word)) ||
        (m.genres && m.genres.some(g => p.includes(g.toLowerCase())))
      );
    }

    // Default recommendations if still empty
    if (matched.length === 0) {

      matched = list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 3);
      return {
        movies: matched,
        response: `I couldn't find exact matches for that query in our local catalog, but here are some of our highest-rated recommendations that you might enjoy!`
      };
    }

    const matchedTitlesStr = matched.slice(0, 3).map(m => `"${m.title}" (Rating: ★ ${m.rating})`).join(', ');
    const criteriaDescription = [
      genres.length > 0 ? `${genres.join(', ')} genre` : null,
      region !== "" ? `${region} region` : null,
      duration !== "" ? `${duration} duration` : null,
      highRating ? "highly rated" : null,
      targetYear !== "" ? `released in ${targetYear}` : null
    ].filter(Boolean).join(', ');

    return {
      movies: matched.slice(0, 4),
      response: `I've analyzed your request for movies matching *${criteriaDescription || 'your custom keywords'}*. I found ${matched.length} title(s)! I highly recommend watching: ${matchedTitlesStr}.`
    };
  };

  // Async call to Google Gemini 1.5 Flash free AI model API
  const queryGeminiAI = async (userPrompt) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey || apiKey === "your_gemini_api_key_here") {
      return null; // Fallback to local rule engine
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are MovieGPT, a cinematic movie recommendation AI assistant. A user is asking: "${userPrompt}". Provide a friendly, engaging, concise response (2-3 sentences max) recommending top films that fit their request.`
            }]
          }]
        })
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (err) {
      console.warn("Gemini API call failed, switching to local NLP matcher:", err);
      return null;
    }
  };

  const handleSend = async (text) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Compute local catalog movie filter matches
    const result = parsePromptAndFilter(text);

    // Call live Google Gemini AI
    const geminiTextResponse = await queryGeminiAI(text);

    const aiMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: geminiTextResponse || result.response
    };

    setMessages(prev => [...prev, aiMessage]);
    setSuggestedMovies(result.movies);
    setIsTyping(false);
  };

  return (
    <div className="chat-container">
      {/* Modern AI Header Bar */}
      <div 
        className="px-4 py-3 d-flex align-items-center justify-content-between border-bottom border-secondary border-opacity-10"
        style={{ background: 'var(--bg-tertiary)' }}
      >
        <div className="d-flex align-items-center gap-3">
          <div 
            className="rounded-circle d-flex align-items-center justify-content-center text-white"
            style={{
              width: '42px',
              height: '42px',
              background: 'linear-gradient(135deg, #00F2FE 0%, #9D50BB 100%)',
              boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)',
              fontSize: '1.2rem'
            }}
          >
            🤖
          </div>
          <div>
            <h5 className="m-0 fw-bold cyber-text-gradient" style={{ fontSize: '1.1rem' }}>
              MovieGPT <span className="badge bg-success bg-opacity-25 text-success rounded-pill ms-2" style={{ fontSize: '0.65rem' }}>Live AI</span>
            </h5>
            <small className="text-secondary" style={{ fontSize: '0.75rem' }}>
              Powered by Google Gemini 1.5 Flash
            </small>
          </div>
        </div>
      </div>

      {/* Messages Window */}
      <div className="chat-history">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`chat-bubble ${msg.sender === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
            >
              <div className="d-flex align-items-center gap-2 mb-1 opacity-75" style={{ fontSize: '0.8rem' }}>
                <span>{msg.sender === 'user' ? '👤 You' : '🤖 MovieGPT'}</span>
              </div>
              <p className="m-0" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{msg.text}</p>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="chat-bubble chat-bubble-ai d-flex align-items-center gap-2"
            >
              <span style={{ fontSize: '0.8rem' }}>🤖 MovieGPT is thinking</span>
              <div className="typing-indicator">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Movies Grid Inline */}
      {suggestedMovies.length > 0 && !isTyping && (
        <div 
          className="px-4 py-3 border-top border-secondary border-opacity-10" 
          style={{ background: 'rgba(5, 5, 8, 0.4)' }}
        >
          <span className="text-white-50 d-block mb-3 small fw-bold text-uppercase" style={{ letterSpacing: '0.05em' }}>
            🤖 AI Recommended Titles ({suggestedMovies.length})
          </span>
          <Row className="g-3 overflow-x-auto flex-nowrap pb-2">
            {suggestedMovies.map((movie) => (
              <Col key={movie.id} xs={8} sm={6} md={4} lg={3} style={{ minWidth: '180px' }}>
                <div style={{ transform: 'scale(0.95)', transformOrigin: 'top left' }}>
                  <MovieCard movie={movie} onClick={() => {
                    const routeId = movie.imdbId || encodeURIComponent(movie.title);
                    window.location.href = `/movie/${routeId}`;
                  }} />
                </div>
              </Col>
            ))}
          </Row>
        </div>
      )}

        {/* Suggestion Chips */}
        <div className="d-flex flex-wrap gap-1.5 px-3 py-2 border-top border-secondary border-opacity-10" style={{ background: 'var(--bg-tertiary)' }}>
          {GPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => handleSend(suggestion)}
              disabled={isTyping}
              className="chip-suggestion border-0"
            >
              💡 {suggestion}
            </button>
          ))}
        </div>



      {/* Input bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputValue);
        }}
        className="chat-input-wrapper p-3 d-flex gap-2 align-items-center"
        style={{
          background: 'var(--bg-tertiary)',
          borderTop: '1px solid var(--card-border)'
        }}
      >
        <div className="position-relative flex-grow-1 d-flex align-items-center">
          <span 
            className="position-absolute ms-3 text-white-50"
            style={{ fontSize: '1.1rem', zIndex: 5 }}
          >
            ✨
          </span>
          <input
            type="text"
            placeholder="Ask MovieGPT anything: 'Top 3 sci-fi mind benders', 'Family comedies on Netflix'..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            className="chat-input w-100 ps-5 pe-4 py-3 rounded-pill"
            style={{
              background: 'var(--bg-secondary)',
              border: '1.5px solid var(--card-border)',
              color: 'var(--text-primary)',
              fontSize: '0.95rem'
            }}
          />
        </div>
        <button
          type="submit"
          disabled={isTyping || !inputValue.trim()}
          className="cyber-btn-primary rounded-pill px-4 py-3 d-flex align-items-center gap-2 text-white"
        >
          <span>Send</span>
          <span style={{ fontSize: '0.9rem' }}>🚀</span>
        </button>
      </form>
    </div>
  );
};

export default MovieGPT;
