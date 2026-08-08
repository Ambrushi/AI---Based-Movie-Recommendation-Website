import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../store/themeStore';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useThemeStore();

  const iconVariants = {
    initial: { scale: 0.5, rotate: -45, opacity: 0 },
    animate: { scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 200, damping: 15 } },
    exit: { scale: 0.5, rotate: 45, opacity: 0, transition: { duration: 0.15 } }
  };

  const buttonVariants = {
    hover: { scale: 1.05, boxShadow: 'var(--glow-effect)' },
    tap: { scale: 0.95 }
  };

  return (
    <motion.button
      variants={buttonVariants}
      whileHover="hover"
      whileTap="tap"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--card-border)',
        borderRadius: '50px',
        width: '48px',
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        color: 'var(--accent-gold)',
        outline: 'none',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'var(--card-shadow)',
        transition: 'border-color 0.3s ease, background-color 0.3s ease'
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'dark' ? (
          /* Midnight Moon Icon */
          <motion.svg
            key="moon"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </motion.svg>
        ) : (
          /* Premium Radiant Sun Icon */
          <motion.svg
            key="sun"
            variants={iconVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </motion.svg>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
export default ThemeToggle;
