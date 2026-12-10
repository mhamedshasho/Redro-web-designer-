import type { DocumentNode, WebsiteProject } from "./document";

export function isWebsiteProject(value: unknown): value is WebsiteProject {
  if (!value || typeof value !== "object") return false;
  const project = value as Partial<WebsiteProject>;
  return typeof project.id === "string"
    && typeof project.name === "string"
    && typeof project.schemaVersion === "number"
    && Array.isArray(project.pages)
    && project.pages.length > 0
    && project.pages.every((page) => page && typeof page.id === "string" && Array.isArray(page.nodes));
}

export function findNodeById(nodes: DocumentNode[], id: string): DocumentNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const nested = findNodeById(node.children, id);
    if (nested) return nested;
  }
  return undefined;
}

export function collectImageNodes(nodes: DocumentNode[]): DocumentNode[] {
  return nodes.flatMap((node) => [
    ...(node.type === "image" ? [node] : []),
    ...collectImageNodes(node.children),
  ]);
}
