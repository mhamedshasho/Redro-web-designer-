import type { DocumentNode } from "./document";

export const shapeClipPaths: Record<NonNullable<DocumentNode["layout"]["shapeKind"]>, string | undefined> = {
  rectangle: undefined,
  ellipse: undefined,
  triangle: "polygon(50% 0%, 100% 100%, 0% 100%)",
  diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
  pentagon: "polygon(50% 0%, 100% 38%, 81% 100%, 19% 100%, 0% 38%)",
  star: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 94%, 50% 72%, 21% 94%, 32% 57%, 2% 35%, 39% 35%)",
  line: "polygon(0% 86%, 0% 74%, 100% 14%, 100% 26%)",
  arrow: "polygon(0% 35%, 68% 35%, 68% 5%, 100% 50%, 68% 95%, 68% 65%, 0% 65%)",
};

export function getNodeLabel(node: DocumentNode): string {
  if (node.type !== "shape") return node.name;
  const labels: Record<NonNullable<DocumentNode["layout"]["shapeKind"]>, string> = {
    rectangle: "Rectangle",
    ellipse: "Ellipse",
    triangle: "Triangle",
    diamond: "Diamond",
    pentagon: "Pentagon",
    star: "Star",
    line: "Line",
    arrow: "Arrow",
  };
  return labels[node.layout.shapeKind ?? "rectangle"];
}
