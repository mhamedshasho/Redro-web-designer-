import { useEffect } from "react";
import type { WebsiteProject } from "../model/document";
import { saveProject } from "../storage/project-storage";
import { useEditorStore } from "../store/editor-store";

export function useProjectPersistence(project: WebsiteProject, isReady: boolean, storageError: string | null, initialize: () => Promise<void>) {
  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isReady || storageError) return;
    const timer = window.setTimeout(() => {
      void saveProject(project).catch((error: unknown) => {
        useEditorStore.setState({
          storageError: error instanceof Error ? error.message : "Unable to save this project locally.",
        });
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [project, isReady, storageError]);
}
