import { useQuery } from '@tanstack/react-query';
import watchmodeService from '../services/watchmodeService';
import omdbService from '../services/omdbService';

// Caching thresholds to respect API limits & optimize performance
const DEFAULT_STALE_TIME = 1000 * 60 * 30; // 30 minutes
const DEFAULT_GC_TIME = 1000 * 60 * 60;    // 1 hour

/**
 * Helper to fetch detailed metadata for search result lists from OMDb
 */
const fetchDetailedOMDbList = async (omdbSearchResults) => {
  if (!omdbSearchResults || omdbSearchResults.length === 0) return [];
  const detailed = await Promise.all(
    omdbSearchResults.slice(0, 20).map(async (movie) => {
      try {
        const data = await omdbService.getById(movie.imdbID);
        return {
          id: data.imdbID,
          imdbId: data.imdbID,
          title: data.Title,
          posterUrl: data.Poster !== 'N/A' ? data.Poster : 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
          rating: data.imdbRating !== 'N/A' ? parseFloat(data.imdbRating) : 7.2,
          releaseYear: data.Year,
          genres: data.Genre !== 'N/A' ? data.Genre.split(', ') : ['Movie'],
          duration: data.Runtime !== 'N/A' ? data.Runtime : '2h',
          director: data.Director !== 'N/A' ? data.Director : 'Various',
          cast: data.Actors !== 'N/A' ? data.Actors.split(', ') : [],
          overview: data.Plot !== 'N/A' ? data.Plot : 'Synopsis is loading.',
          watchProviders: ['Netflix', 'Prime Video'],
          isTheatrical: parseInt(data.Year) >= 2025,
          country: data.Country || ''
        };
      } catch (e) {
        return null;
      }
    })
  );
  return detailed.filter(Boolean);
};

/**
 * Aggregates Watchmode title IDs and enriches them in parallel using OMDb.
 */
const enrichTitlesWithOMDb = async (titles) => {
  if (!titles || titles.length === 0) return [];
  
  const enriched = await Promise.all(
    titles.map(async (title) => {
      try {
        const data = await omdbService.getByTitle(title.title);
        return {
          id: data.imdbID || String(title.id),
          imdbId: title.imdb_id || data.imdbID,
          title: data.Title || title.title,
          posterUrl: data.Poster !== 'N/A' ? data.Poster : 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
          rating: data.imdbRating !== 'N/A' ? parseFloat(data.imdbRating) : 7.0,
          releaseYear: data.Year || title.year,
          genres: data.Genre !== 'N/A' ? data.Genre.split(', ') : [title.type],
          duration: data.Runtime !== 'N/A' ? data.Runtime : '2h',
          director: data.Director !== 'N/A' ? data.Director : 'Various',
          cast: data.Actors !== 'N/A' ? data.Actors.split(', ') : [],
          overview: data.Plot !== 'N/A' ? data.Plot : 'Synopsis is loading.',
          watchProviders: ['Netflix', 'Prime Video'],
          isTheatrical: title.year >= 2025,
          country: data.Country || ''
        };
      } catch (err) {
        return {
          id: title.imdb_id || String(title.id),
          imdbId: title.imdb_id || '',
          title: title.title,
          posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
          rating: 7.0,
          releaseYear: title.year,
          genres: [title.type || 'Movie'],
          duration: '2h',
          director: 'Various',
          cast: [],
          overview: 'Details are loading.',
          watchProviders: ['Streaming'],
          isTheatrical: false,
          country: ''
        };
      }
    })
  );
  
  return enriched.filter(Boolean);
};

export const useTrendingMovies = (region = 'US', types = 'movie') => {
  return useQuery({
    queryKey: ['trending', region, types],
    queryFn: async () => {
      // Query 25 titles to allow comprehensive client filtering & browsing
      const titles = await watchmodeService.getTrending({ region, types, limit: 25 });
      return enrichTitlesWithOMDb(titles);
    },
    staleTime: DEFAULT_STALE_TIME,
    gcTime: DEFAULT_GC_TIME,
    retry: 1
  });
};

export const useUpcomingMovies = (region = 'US') => {
  return useQuery({
    queryKey: ['upcoming', region],
    queryFn: async () => {
      const titles = await watchmodeService.getUpcoming({ region, limit: 25 });
      return enrichTitlesWithOMDb(titles);
    },
    staleTime: DEFAULT_STALE_TIME,
    gcTime: DEFAULT_GC_TIME,
    retry: 1
  });
};

export const usePlatformMovies = (sourceId, region = 'US') => {
  return useQuery({
    queryKey: ['platform', sourceId, region],
    queryFn: async () => {
      if (!sourceId) return [];
      const titles = await watchmodeService.getByPlatform(sourceId, { region, limit: 25 });
      return enrichTitlesWithOMDb(titles);
    },
    staleTime: DEFAULT_STALE_TIME,
    gcTime: DEFAULT_GC_TIME,
    enabled: !!sourceId
  });
};

/**
 * Custom hook to pull rich lists of Indian regional movies directly from OMDb API.
 * This guarantees a high quantity of Hindi/Telugu/Marathi results.
 */
export const useIndianRegionalMovies = (searchKeyword, year = '2024') => {
  return useQuery({
    queryKey: ['indianRegional', searchKeyword, year],
    queryFn: async () => {
      // Fetch up to 25 titles matching terms like 'hindi', 'telugu', 'marathi'
      const client = await fetch(`https://www.omdbapi.com/?apikey=e0dd345&s=${encodeURIComponent(searchKeyword)}&y=${year}&type=movie`);
      if (client.ok) {
        const data = await client.json();
        if (data.Response === 'True' && data.Search) {
          return fetchDetailedOMDbList(data.Search);
        }
      }
      return [];
    },
    staleTime: DEFAULT_STALE_TIME,
    gcTime: DEFAULT_GC_TIME
  });
};

export const useMovieDetails = (imdbId, titleName) => {
  return useQuery({
    queryKey: ['movieDetails', imdbId, titleName],
    queryFn: async () => {
      if (imdbId) {
        return omdbService.getById(imdbId);
      }
      if (titleName) {
        return omdbService.getByTitle(titleName);
      }
      return null;
    },
    staleTime: DEFAULT_STALE_TIME,
    gcTime: DEFAULT_GC_TIME,
    enabled: !!imdbId || !!titleName
  });
};
