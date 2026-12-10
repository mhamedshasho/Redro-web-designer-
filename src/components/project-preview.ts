import type { ProjectFile } from "./ProjectCodeStudio";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");
}

export function buildPreview(files: ProjectFile[], htmlPath: string): string {
  let html = files.find((file) => file.path === htmlPath)?.content ?? "";
  const originalMarkup = html;
  const styles = files.filter((file) => file.kind === "css");
  const scripts = files.filter((file) => file.kind === "js");
  for (const file of styles) {
    const name = file.path.split("/").pop() ?? file.path;
    const pattern = new RegExp(`<link\\b[^>]*href=["'](?:\\./)?(?:[^"']*/)?${escapeRegExp(name)}["'][^>]*>`, "gi");
    html = html.replace(pattern, "");
  }
  for (const file of scripts) {
    const name = file.path.split("/").pop() ?? file.path;
    const pattern = new RegExp(`<script\\b(?=[^>]*src=["'](?:\\./)?(?:[^"']*/)?${escapeRegExp(name)}["'])[^>]*>\\s*</script>`, "gi");
    html = html.replace(pattern, "");
  }
  const styleMarkup = styles.map((file) => `<style data-redro-file="${file.path}">\n${file.content}\n</style>`).join("\n");
  const scriptMarkup = scripts.map((file) => `<script data-redro-file="${file.path}">\n${file.content}\n</script>`).join("\n");
  const editorScript = `<script id="redro-visual-editor">
  (() => {
    const originalMarkup = ${JSON.stringify(originalMarkup).replace(/</g, "\\u003c")};
    let visualMode = false;
    let selectedId = "";
    const send = (type, payload) => parent.postMessage({ source: "redro-project-editor", type, payload }, "*");
    const describe = (element) => {
      if (!element || ["HTML", "BODY", "SCRIPT", "STYLE", "META", "LINK", "HEAD"].includes(element.tagName)) return;
      if (!element.dataset.redroEditorId) element.dataset.redroEditorId = "node-" + Math.random().toString(36).slice(2);
      const style = getComputedStyle(element);
      send("select", { id: element.dataset.redroEditorId, tag: element.tagName.toLowerCase(), text: (element.innerText || element.alt || "").slice(0, 500), color: style.color, background: style.backgroundColor, fontSize: style.fontSize, width: Math.round(element.getBoundingClientRect().width) + "px", height: Math.round(element.getBoundingClientRect().height) + "px" });
    };
    document.addEventListener("click", (event) => {
      if (!visualMode) return;
      const target = event.target instanceof Element ? event.target.closest("*") : null;
      if (!target) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (selectedId) document.querySelectorAll("[data-redro-editor-selected]").forEach((item) => item.removeAttribute("data-redro-editor-selected"));
      describe(target);
      selectedId = target.dataset.redroEditorId || "";
      target.setAttribute("data-redro-editor-selected", "true");
    }, true);
    window.addEventListener("message", (event) => {
      const data = event.data;
      if (!data || data.source !== "redro-parent-editor") return;
      if (data.type === "mode") visualMode = Boolean(data.enabled);\n      if (data.type === "export") {\n        const copy = document.documentElement.cloneNode(true);\n        copy.querySelectorAll("[data-redro-file], #redro-visual-editor, #redro-editor-marker, [data-redro-editor-selected], [data-redro-editor-id]").forEach((node) => {\n          if (node.tagName === "SCRIPT" || node.tagName === "STYLE") node.remove();\n          else { node.removeAttribute("data-redro-editor-selected"); node.removeAttribute("data-redro-editor-id"); }\n        });\n        const original = new DOMParser().parseFromString(originalMarkup, "text/html");\n        original.querySelectorAll(\x27link[rel="stylesheet"]\x27).forEach((node) => copy.querySelector("head")?.appendChild(node.cloneNode(true)));\n        original.querySelectorAll("script[src]").forEach((node) => copy.querySelector("body")?.appendChild(node.cloneNode(true)));\n        send("export", "<!doctype html>\n" + copy.outerHTML);\n      }
      if (data.type === "update" && selectedId) {
        const element = document.querySelector('[data-redro-editor-id="' + CSS.escape(selectedId) + '"]');
        if (!element) return;
        const { property, value } = data.payload;
        if (property === "text" && element.children.length === 0) element.textContent = value;
        else if (["color", "backgroundColor", "fontSize", "width", "height"].includes(property)) element.style[property] = value;
        describe(element);
      }
    });
    const marker = document.createElement("style");
    marker.id = "redro-editor-marker";
    marker.textContent = '[data-redro-editor-selected="true"]{outline:2px solid #ef3340!important;outline-offset:3px!important;cursor:crosshair!important}';
    document.head.appendChild(marker);
  })();
  </script>`;
  if (styleMarkup) html = html.includes("</head>") ? html.replace("</head>", `${styleMarkup}\n</head>`) : `${styleMarkup}\n${html}`;
  if (scriptMarkup) html = html.includes("</body>") ? html.replace("</body>", `${scriptMarkup}\n</body>`) : `${html}\n${scriptMarkup}`;
  return html.includes("</body>") ? html.replace("</body>", `${editorScript}</body>`) : html + editorScript;
}
