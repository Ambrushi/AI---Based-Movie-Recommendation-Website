import { create } from 'zustand';

export const useThemeStore = create((set, get) => {
  // Check if system prefers dark mode
  const getSystemTheme = () => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark'; // Fallback to Midnight Cinema default dark
  };

  // Get initial theme from localStorage or system preference
  const getInitialTheme = () => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('filmynation-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      return getSystemTheme();
    }
    return 'dark';
  };

  // Get initial watchlist from localStorage
  const getInitialWatchlist = () => {
    if (typeof window !== 'undefined') {
      const savedList = localStorage.getItem('filmynation-watchlist');
      try {
        return savedList ? JSON.parse(savedList) : [];
      } catch (e) {
        return [];
      }
    }
    return [];
  };

  const initialTheme = getInitialTheme();
  const initialWatchlist = getInitialWatchlist();

  // Apply theme class/attribute to document root
  const applyTheme = (theme) => {
    if (typeof window !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.setAttribute('data-bs-theme', theme);
      document.documentElement.style.colorScheme = theme;
    }
  };

  // Run immediately on store initialization
  applyTheme(initialTheme);

  // Setup system listener
  if (typeof window !== 'undefined' && window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('filmynation-theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        set({ theme: newTheme });
        applyTheme(newTheme);
      }
    });
  }

  return {
    theme: initialTheme,
    watchlist: initialWatchlist,
    toggleTheme: () => {
      const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('filmynation-theme', nextTheme);
      applyTheme(nextTheme);
      set({ theme: nextTheme });
    },
    toggleWatchlist: (movie) => {
      const currentList = get().watchlist;
      const exists = currentList.find((m) => m.id === movie.id);
      let updatedList;
      if (exists) {
        updatedList = currentList.filter((m) => m.id !== movie.id);
      } else {
        updatedList = [...currentList, movie];
      }
      localStorage.setItem('filmynation-watchlist', JSON.stringify(updatedList));
      set({ watchlist: updatedList });
    }
  };
});
