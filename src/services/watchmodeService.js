import { watchmodeClient } from './apiClient';

const WATCHMODE_API_KEY = import.meta.env.VITE_WATCHMODE_API_KEY || 'GBvb3pJobhDHZYoq4H6zCBWLGNiZ2i2y68hkBLuY';

export const watchmodeService = {
  /**
   * Fetches trending list from Watchmode
   * @param {Object} params options
   * @param {string} params.region Country code (default 'US', supports 'IN')
   * @param {string} params.types 'movie', 'tv', or 'anime'
   */
  getTrending: async ({ region = 'US', types = 'movie', limit = 10 } = {}) => {
    // Watchmode list-titles endpoint supporting filters and region codes
    const response = await watchmodeClient.get('/list-titles/', {
      params: {
        apiKey: WATCHMODE_API_KEY,
        regions: region,
        types: types,
        limit: limit,
        sort_by: 'popularity_desc'
      }
    });
    
    // Return titles containing IMDB IDs
    return response.data?.titles || [];
  },

  /**
   * Fetches upcoming theatrical and OTT releases
   * @param {Object} params options
   */
  getUpcoming: async ({ region = 'US', limit = 10 } = {}) => {
    const response = await watchmodeClient.get('/list-titles/', {
      params: {
        apiKey: WATCHMODE_API_KEY,
        regions: region,
        limit: limit,
        sort_by: 'release_date_asc',
        types: 'movie'
      }
    });
    return response.data?.titles || [];
  },

  /**
   * Fetches platform-specific lists (e.g. Netflix, Prime Video, Disney+)
   * @param {string} sourceId Watchmode source identifier (e.g. 203 for Netflix)
   */
  getByPlatform: async (sourceId, { region = 'US', limit = 10 } = {}) => {
    const response = await watchmodeClient.get('/list-titles/', {
      params: {
        apiKey: WATCHMODE_API_KEY,
        regions: region,
        source_ids: sourceId,
        limit: limit,
        sort_by: 'popularity_desc'
      }
    });
    return response.data?.titles || [];
  }
};
export default watchmodeService;
