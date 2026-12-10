import { useEffect } from "react";
import { useEditorStore } from "../store/editor-store";

export function useEditorKeyboardShortcuts() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (editing) return;
      const command = event.ctrlKey || event.metaKey;
      const actions = useEditorStore.getState();
      if (command && event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        actions.undo();
      } else if (command && (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey))) {
        event.preventDefault();
        actions.redo();
      } else if (command && event.key.toLowerCase() === "d") {
        event.preventDefault();
        actions.duplicateSelected();
      } else if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        actions.deleteSelected();
      } else if (event.key === "Escape") {
        actions.selectNode(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
