"use client";

import { useEffect, useCallback } from "react";
import { useAppContext } from "./useAppContext";
import { logger } from "@/lib/logger";

interface KeyboardShortcutHandler {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  handler: () => void;
}

/**
 * Hook for registering global keyboard shortcuts
 * Provides common shortcuts for the application
 */
export function useKeyboardShortcuts(): void {
  const { darkMode, setDarkMode } = useAppContext();

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);
      const isCtrlOrCmd = isMac ? event.metaKey : event.ctrlKey;

      // Cmd/Ctrl + Shift + D: Toggle dark mode
      if (isCtrlOrCmd && event.shiftKey && event.key.toLowerCase() === "d") {
        event.preventDefault();
        setDarkMode(!darkMode);
        logger.info("keyboard-shortcuts", "Dark mode toggled", {
          isDarkMode: !darkMode,
        });
        return;
      }

      // Cmd/Ctrl + K: Command palette (reserved for future use)
      if (isCtrlOrCmd && event.key.toLowerCase() === "k") {
        event.preventDefault();
        logger.debug("keyboard-shortcuts", "Command palette shortcut triggered");
        // TODO: Implement command palette
        return;
      }

      // Cmd/Ctrl + 1-4: Switch tabs
      if (isCtrlOrCmd && event.key >= "1" && event.key <= "4") {
        event.preventDefault();
        const tabIndex = parseInt(event.key) - 1;
        const tabNames = ["chat", "workflow", "dashboard", "docs"];
        const tabName = tabNames[tabIndex];

        logger.info("keyboard-shortcuts", `Tab switched`, {
          tab: tabName,
          index: tabIndex,
        });

        // Dispatch custom event for tab switching
        const tabEvent = new CustomEvent("tab-switch", {
          detail: { index: tabIndex, name: tabName },
        });
        window.dispatchEvent(tabEvent);
        return;
      }

      // ?: Show keyboard shortcuts help
      if (event.key === "?" && !isCtrlOrCmd && !event.shiftKey) {
        event.preventDefault();
        logger.debug("keyboard-shortcuts", "Help triggered");

        // Dispatch custom event for help
        const helpEvent = new CustomEvent("show-help");
        window.dispatchEvent(helpEvent);
        return;
      }
    },
    [darkMode, setDarkMode]
  );

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") {
      return;
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);
}
