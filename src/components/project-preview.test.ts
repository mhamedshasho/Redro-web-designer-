import { describe, expect, it } from "vitest";
import type { ProjectFile } from "./project-types";
import { buildPreview } from "./project-preview";

describe("imported project preview", () => {
  it("injects project CSS and JavaScript into the preview document", () => {
    const files: ProjectFile[] = [
      { path: "index.html", kind: "html", content: '<!doctype html><html><head><link rel="stylesheet" href="styles.css"></head><body><h1>Redro</h1><script src="app.js"></script></body></html>' },
      { path: "styles.css", kind: "css", content: "body { color: red; }" },
      { path: "app.js", kind: "js", content: "window.redroReady = true;" },
    ];

    const preview = buildPreview(files, "index.html");

    expect(preview).toContain('<style data-redro-file="styles.css">');
    expect(preview).toContain("body { color: red; }");
    expect(preview).toContain('<script data-redro-file="app.js">');
    expect(preview).toContain("window.redroReady = true;");
    expect(preview).not.toContain('<link rel="stylesheet" href="styles.css">');
    expect(preview).not.toContain('<script src="app.js"></script>');
    expect(preview).toContain('id="redro-visual-editor"');
  });

  it("keeps the original HTML content when no stylesheet or script is supplied", () => {
    const files: ProjectFile[] = [
      { path: "index.html", kind: "html", content: "<main>Original content</main>" },
    ];

    expect(buildPreview(files, "index.html")).toContain("<main>Original content</main>");
  });
});
