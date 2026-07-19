import { useEffect } from "react";

interface KeyboardShortcutsProps {
  onEsc?: () => void;
  onCtrlK?: () => void;
}

export const useKeyboardShortcuts = ({ onEsc, onCtrlK }: KeyboardShortcutsProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape key to dismiss active popups/modals
      if (event.key === "Escape") {
        if (onEsc) {
          event.preventDefault();
          onEsc();
        }
      }

      // Ctrl+K or Cmd+K to launch the clinical AI co-pilot/assistant
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        if (onCtrlK) {
          event.preventDefault();
          onCtrlK();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onEsc, onCtrlK]);
};
