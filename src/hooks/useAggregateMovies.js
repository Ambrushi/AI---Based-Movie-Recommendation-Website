import { useQuery, useQueries } from '@tanstack/react-query';
import movieService from '../services/movieService';
import omdbService from '../services/omdbService';

/**
 * Custom hook performing hybrid list aggregation
 * Step 1: Fetch list of IDs & titles from Watchmode
 * Step 2: Concurrently query OMDb details for each using useQueries
 * Step 3: Resiliently map aggregated details, falling back to Watchmode on OMDb failure
 * @param {string} region Defaults to 'IN' for Indian OTT listings
 */
export const useAggregateMovies = (region = 'IN') => {
  // Step 1: Query Watchmode list
  const { 
    data: watchmodeList = [], 
    isLoading: isLoadingList, 
    error: errorList,
    refetch: refetchList
  } = useQuery({
    queryKey: ['watchmodeRawList', region],
    queryFn: () => movieService.getWatchmodeList(region, 20),
    staleTime: 1000 * 60 * 30
  });

  // Step 2: Map IMDb IDs / Titles into concurrent OMDb queries using useQueries
  const omdbQueries = useQueries({
    queries: watchmodeList.map((movie) => ({
      queryKey: ['omdbConcurrentDetails', movie.imdb_id || movie.title],
      queryFn: async () => {
        try {
          if (movie.imdb_id) {
            return await omdbService.getById(movie.imdb_id);
          }
          return await omdbService.getByTitle(movie.title);
        } catch (e) {
          // Gracefully return null on failure so the aggregator falls back
          console.warn(`OMDb detail query failed for: ${movie.title}. Falling back to basic Watchmode info.`);
          return null;
        }
      },
      staleTime: 1000 * 60 * 30,
      enabled: !!movie
    }))
  });

  // Step 3: Aggregate states and map resilient output
  const isLoadingDetails = omdbQueries.some((q) => q.isLoading);
  const hasDetailsError = omdbQueries.some((q) => q.isError);

  const combinedData = watchmodeList.map((movie, index) => {
    const omdbData = omdbQueries[index]?.data;

    // Resilient Fallback: If OMDb query returned null or failed, use basic Watchmode parameters
    if (!omdbData) {
      return {
        id: String(movie.id),
        imdbId: movie.imdb_id || '',
        title: movie.title,
        posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
        rating: 7.0,
        releaseYear: movie.year,
        genres: [movie.type || 'Movie'],
        duration: '2h',
        director: 'Unknown',
        cast: [],
        overview: 'Description is currently loading from network.',
        watchProviders: ['OTT Streaming'],
        isTheatrical: false,
        country: ''
      };
    }

    return {
      id: omdbData.imdbID || String(movie.id),
      imdbId: omdbData.imdbID || movie.imdb_id,
      title: omdbData.Title || movie.title,
      posterUrl: omdbData.Poster !== 'N/A' ? omdbData.Poster : 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
      rating: omdbData.imdbRating !== 'N/A' ? parseFloat(omdbData.imdbRating) : 7.0,
      releaseYear: omdbData.Year || movie.year,
      genres: omdbData.Genre !== 'N/A' ? omdbData.Genre.split(', ') : [movie.type],
      duration: omdbData.Runtime || '2h',
      director: omdbData.Director || 'Various',
      cast: omdbData.Actors !== 'N/A' ? omdbData.Actors.split(', ') : [],
      overview: omdbData.Plot || 'No plot summary available.',
      watchProviders: ['Netflix', 'Prime Video'],
      isTheatrical: parseInt(omdbData.Year) >= 2025,
      country: omdbData.Country || ''
    };
  });

  return {
    data: combinedData,
    isLoading: isLoadingList || isLoadingDetails,
    isError: errorList || hasDetailsError,
    refetch: () => {
      refetchList();
      omdbQueries.forEach((q) => q.refetch());
    }
  };
};
