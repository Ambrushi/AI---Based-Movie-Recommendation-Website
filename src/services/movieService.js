import { watchmodeClient } from './apiClient';

const WATCHMODE_API_KEY = import.meta.env.VITE_WATCHMODE_API_KEY || 'GBvb3pJobhDHZYoq4H6zCBWLGNiZ2i2y68hkBLuY';

export const movieService = {
  /**
   * Fetches list of trending or releasing titles from Watchmode
   * @param {string} region Defaults to 'IN' for Indian OTT availability
   * @param {number} limit Number of records to request
   */
  getWatchmodeList: async (region = 'IN', limit = 20) => {
    const response = await watchmodeClient.get('/list-titles/', {
      params: {
        apiKey: WATCHMODE_API_KEY,
        regions: region,
        limit: limit,
        sort_by: 'popularity_desc'
      }
    });

    // Returns array of movies, containing title, year, type, and imdb_id
    return response.data?.titles || [];
  }
};

export default movieService;
