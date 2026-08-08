import axios from 'axios';

// Default global timeout configuration
const DEFAULT_TIMEOUT = 10000; // 10 seconds

// Custom error handling factory
export class ApiError extends Error {
  constructor(message, status, originalError) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.originalError = originalError;
  }
}

// Watchmode Axios Instance
export const watchmodeClient = axios.create({
  baseURL: 'https://api.watchmode.com/v1',
  timeout: DEFAULT_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

// OMDb Axios Instance
export const omdbClient = axios.create({
  baseURL: 'https://www.omdbapi.com',
  timeout: DEFAULT_TIMEOUT
});

// Universal Retry Interceptor
const setupRetryInterceptor = (axiosInstance) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const { config, response } = error;
      
      // Setup default retry config if not present
      if (!config || !config.retry) {
        config.retry = 2; // Retry twice before failing
        config.retryCount = 0;
      }
      
      // Check if we should retry (Timeout errors or 429 Too Many Requests / 503 Service Unavailable)
      const shouldRetry = 
        error.code === 'ECONNABORTED' || 
        (response && (response.status === 429 || response.status >= 500));
        
      if (shouldRetry && config.retryCount < config.retry) {
        config.retryCount += 1;
        // Wait with exponential backoff (e.g. 1s, 2s)
        const delay = Math.pow(2, config.retryCount) * 500;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return axiosInstance(config);
      }
      
      // Throw friendly user-facing messages
      let message = 'An unexpected connection error occurred. Please try again.';
      let status = response ? response.status : null;
      
      if (error.code === 'ECONNABORTED') {
        message = 'The server took too long to respond. Please check your connection and retry.';
      } else if (status === 404) {
        message = 'The requested movie metadata could not be found.';
      } else if (status === 401 || status === 403) {
        message = 'Invalid API credentials. Please check your configuration keys.';
      } else if (status === 429) {
        message = 'API request limit exceeded. Please try again in a few moments.';
      }
      
      return Promise.reject(new ApiError(message, status, error));
    }
  );
};

setupRetryInterceptor(watchmodeClient);
setupRetryInterceptor(omdbClient);
