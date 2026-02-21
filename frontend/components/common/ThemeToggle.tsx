"use client";

import React from "react";
import { useAppContext } from "@/hooks/useAppContext";

/**
 * Theme Toggle Component
 * Allows users to switch between dark and light modes
 */
export function ThemeToggle(): React.ReactElement {
  const { darkMode, setDarkMode } = useAppContext();

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
      title={darkMode ? "Switch to light mode (Cmd+Shift+D)" : "Switch to dark mode (Cmd+Shift+D)"}
      aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      {darkMode ? (
        <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.536l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.828-2.828a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707zm.707 5.657a1 1 0 01-1.414 0l-.707-.707a1 1 0 011.414-1.414l.707.707zM9 16a1 1 0 01-1 1H7a1 1 0 110-2h1a1 1 0 011 1zm-4.536-2.464a1 1 0 01-1.414 0l-.707-.707a1 1 0 011.414-1.414l.707.707zM4 12a1 1 0 01-1-1V9a1 1 0 112 0v2a1 1 0 01-1 1zm1.464-6.464a1 1 0 000-1.414L4.757 2.929a1 1 0 00-1.414 1.414l.707.707z"
            clipRule="evenodd"
          />
        </svg>
      ) : (
        <svg className="h-5 w-5 text-slate-700" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      )}
    </button>
  );
}
