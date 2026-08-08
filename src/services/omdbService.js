import { omdbClient } from './apiClient';

const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY || 'e0dd345';

export const omdbService = {
  /**
   * Fetches detailed metadata for a single title using IMDb ID
   * @param {string} imdbId Movie IMDb ID (e.g. tt3896198)
   */
  getById: async (imdbId) => {
    if (!imdbId) return null;
    const response = await omdbClient.get('/', {
      params: {
        apikey: OMDB_API_KEY,
        i: imdbId,
        plot: 'full'
      }
    });

    if (response.data?.Response === 'False') {
      throw new Error(response.data?.Error || 'Movie not found in OMDb');
    }

    return response.data;
  },

  /**
   * Fetches detailed metadata for a title using Title name
   * @param {string} title Movie title
   */
  getByTitle: async (title) => {
    const response = await omdbClient.get('/', {
      params: {
        apikey: OMDB_API_KEY,
        t: title,
        plot: 'full'
      }
    });

    if (response.data?.Response === 'False') {
      throw new Error(response.data?.Error || 'Movie not found in OMDb');
    }

    return response.data;
  }
};
export default omdbService;
