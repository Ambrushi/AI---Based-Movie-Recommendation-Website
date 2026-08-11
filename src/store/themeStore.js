import { create } from 'zustand';

export const useThemeStore = create((set, get) => {
  // Check time of day: Day mode (6 AM to 6 PM), Night mode (6 PM to 6 AM)
  const getTimeBasedTheme = () => {
    if (typeof window !== 'undefined') {
      const currentHour = new Date().getHours();
      return (currentHour >= 6 && currentHour < 18) ? 'light' : 'dark';
    }
    return 'dark';
  };

  // Get initial theme: explicit user choice in localStorage taking priority over auto time-based theme
  const getInitialTheme = () => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('filmynation-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      return getTimeBasedTheme();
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

