# Redro Web Designer

**Design Anything. No Code Required.**

Redro Web Designer is a visual, no-code website authoring environment. Users create real, responsive websites through a freeform visual editor, element properties, reusable components, and visual interaction logic. The editor generates production-ready web files behind the scenes.

## Product principles

- Visual-first authoring: users should not need to write HTML, CSS, or JavaScript.
- Freeform canvas with precise positioning, alignment, layers, grouping, and responsive layouts.
- One document model powers both the editor preview and exported website.
- Local-first project storage with explicit project export and import.
- Clear separation between browser-only interactions and features requiring a backend or external provider.
- Export real website files; hosting remains the user's choice.
- Optional PWA output, not forced on every project.
- Chrome and Firefox are the initial supported browsers. The workspace adapts its layout to narrow screens; some advanced inspector controls remain desktop-oriented.

## Current status

The repository now contains an early React/TypeScript editor foundation with local IndexedDB persistence, validated `.redro.json` project import/export for manual backups, relative Vite asset paths for root and GitHub Pages subpath deployments, a visible startup fallback when application scripts fail to load, a React render-error recovery screen, canvas element selection, rectangle, ellipse, triangle, diamond, pentagon, star, line, and arrow shape variants with editable shape type and corner radius, text insertion with direct double-click inline editing (Enter to finish, Shift+Enter for a new line, Escape to cancel), plus live Desktop, Tablet (768px), and Mobile (390px) canvas preview modes, drag-and-drop placement of Text, Shape, and Section tools onto the canvas, direct image-file drop (PNG/JPEG/WebP/GIF up to 8 MB), pointer-based movement and resizing, direct rotation, multi-selection, layer visibility and locking, typography controls for font family/weight/style/decoration/line-height/letter-spacing, image Cover crop focal positioning, a recursive per-page image asset panel with direct selection and in-place image replacement, color/appearance controls, 8px snap grid, multi-element alignment, layer stacking controls, page-level Free/Flexbox/Grid/Flow layouts with gap/padding/alignment controls, basic container creation/grouping/ungrouping with nested child rendering, a recursive expandable layer tree, nested sibling reordering, layer-tree drag-and-drop into eligible containers, deep duplication with regenerated child IDs, inherited container locking, creating new elements directly inside a selected container (including nested containers), multi-selection from the layer tree with Shift-click, moving selected elements into another container while preserving their absolute canvas position when the page and source/target ancestor layouts use Free positioning, cycle and locked-ancestor prevention for reparenting, per-container Free/Flexbox/Grid/Flow layout controls, configurable container direction/gap/padding/columns/alignment, inspector controls, and keyboard undo/redo. The workspace layout adapts to phone-sized screens, while advanced property editing remains more comfortable on desktop.

This is still an early editor prototype. Responsive breakpoint layouts, drag-and-drop reparenting from the layer tree into eligible containers on Free-layout pages (cross-layout reparenting across Flex/Grid ancestors is not supported), pixel-accurate destructive crop editing, a deduplicated binary asset library, reusable components, multi-page editing, responsive breakpoint authoring, and downloadable multi-file/ZIP website packages are not implemented yet. The editor's canvas nodes, recursive layer tree, and inspector are separated into independent components to make repairs more localized. The imported HTML Project Workspace provides visual inspection, a dedicated text code editor with line numbers and Tab/Ctrl+S shortcuts, preview, file downloads, and an Animation Studio with six CSS motion presets plus reusable hover/button/glow/gradient snippets. Generated CSS can be copied or inserted into the imported project's stylesheet list. The Animation Studio currently applies to imported HTML projects, not native canvas nodes. The imported-project code editor edits HTML/CSS/JS text while the visual inspector edits supported DOM properties in the preview; it does not edit the running Redro application source from inside the browser. The current HTML export targets the first page and packages its styling and supported embedded images into one standalone HTML file. Image insertion currently supports PNG, JPEG, WebP, and GIF files up to 8 MB each; image data is stored inside the local project record in IndexedDB, with Contain/Cover/Stretch fitting, adjustable horizontal/vertical crop focal position, standard canvas resizing, and an asset panel listing image elements on the active page with selection and in-place replacement. Each image element currently stores its own data URL; shared binary deduplication is not implemented. Container nesting can be built by selecting a container and adding another container inside it; grouping an already-populated container remains restricted. Project backup files can be exported from the editor and imported after confirmation; imports are limited to 20 MB and validated at the project/page level. The Vite build uses relative asset paths so it can be served from a repository subpath such as GitHub Pages. A startup fallback remains visible if the application bundle cannot load, and React render failures display a reload/recovery screen. The production build has completed successfully through the GitHub Pages deployment workflow. The unit test suite is present but has not been run as part of that deployment.

Project documentation: [Project files and usage](docs/PROJECT-GUIDE.md) · [Animation Studio](docs/ANIMATION-GUIDE.md) · [Development and repair guide](docs/DEVELOPMENT-GUIDE.md) · [Product and Engineering Architecture](docs/PRODUCT-ARCHITECTURE.md).

## Planned initial stack

- React + TypeScript + Vite
- SVG/HTML hybrid canvas
- Zustand for editor state
- IndexedDB for local projects and assets
- Shared document renderer for preview and export
- Vitest and Playwright for automated tests

Run the local checks with:

```bash
npm install
npm run typecheck
npm test
npm run build
```

These checks have not yet been executed in the current development session.
