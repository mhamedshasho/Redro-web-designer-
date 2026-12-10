# Redro Web Designer — Project Guide

## 1. What the application does

Redro Web Designer is a local-first visual website editor. It stores the active Redro design project in the browser, lets the user build pages on a canvas, and exports website HTML. An imported HTML website can be opened separately in the Project Workspace for visual inspection, source editing, preview, and file downloads.

The editor is not an operating system, a cloud IDE, or an AI coding service. Its generated code is deterministic output from the user's design and selected settings. No AI service is required.

## 2. How it works

1. React renders the editor interface.
2. Zustand holds the active project, selected page and nodes, viewport, undo/redo history, and editing actions.
3. The document model stores pages and nested nodes in a consistent structure.
4. IndexedDB saves the local project and its embedded image data.
5. The canvas renders the document model for editing.
6. The export engine converts the project into standalone HTML using the supported styles and assets.
7. The separate Project Workspace loads an imported HTML/CSS/JS project into a sandboxed preview and allows edits to its source files.

The visual editor and the imported-project workspace are separate workflows. Startup/autosave and keyboard shortcuts live in dedicated hooks, while project validation and node lookup live in model utilities. Changes in the imported-project workspace do not silently replace the Redro design project in the background.

## 3. Repository map

| Path | Responsibility |
|---|---|
| `src/main.tsx` | React application entry point |
| `src/App.tsx` | Main editor shell, workspace orchestration, canvas events, project import/export UI |
| `src/styles.css` | Global design system and editor/workspace styles |
| `src/model/document.ts` | Canonical project, page, node, and style types |
| `src/store/editor-store.ts` | Zustand state, editing actions, selection, history, and document mutations |
| `src/storage/project-storage.ts` | IndexedDB persistence |
| `src/export/site-export.ts` | Website HTML generation |
| `src/components/ProjectCodeStudio.tsx` | Imported HTML project workspace orchestration |
| `src/components/CodeEditor.tsx` | Text source editor with line numbers, indentation, and save shortcut |
| `src/components/project-preview.ts` | Builds the isolated imported-project preview |
| `src/components/project-types.ts` | Shared types for imported project files and selected elements |
| `src/components/CanvasNode.tsx` | Canvas node rendering and pointer interactions |
| `src/components/LayerTreeItem.tsx` | Recursive layer tree row and layer actions |
| `src/components/InspectorPanel.tsx` | Page layout, selected element properties, image assets, and layer panel |
| `src/model/node-utils.ts` | Shared shape and node label utilities |
| `src/model/project-utils.ts` | Project validation and recursive node lookup helpers |
| `src/app/useProjectPersistence.ts` | Startup initialization and debounced local autosave |
| `src/app/useEditorKeyboardShortcuts.ts` | Undo, redo, duplicate, delete, and selection keyboard shortcuts |
| `src/components/AnimationStudio.tsx` | Animation presets, live preview, generated CSS, and reusable snippets |
| `src/components/animation-studio.css` | Animation Studio component styles |
| `src/components/code-editor.css` | Dedicated code editor styles |
| `src/ErrorBoundary.tsx` | React rendering failure recovery |
| `src/model/document.test.ts` | Document model tests |
| `src/store/editor-store.test.ts` | Editor state and action tests |
| `src/storage/project-storage.test.ts` | Local storage tests |
| `src/export/site-export.test.ts` | Export behavior tests |
| `docs/` | Product, architecture, usage, animation, and development guides |

## 4. How to use the editor

### Start a design

1. Open the Redro Web Designer website.
2. Create elements with the left toolbar: Text, Shape, Section/Container, or Image.
3. Drag a toolbar element onto the canvas, or click its tool button.
4. Select an element to edit its properties.
5. Double-click text to edit it directly.
6. Use the layer panel to select, hide, lock, reorder, or organize elements.
7. Use Desktop, Tablet, and Mobile preview presets to inspect the canvas at common widths.
8. Use Undo/Redo when needed.
9. Export the project backup before major changes.

### Open an existing website

1. Choose **Open HTML project**.
2. Select the website's HTML, CSS, JavaScript, and asset files together.
3. Use **Visual edit** to select visible elements and edit supported properties.
4. Use **Code editor** to edit HTML, CSS, or JavaScript source. The editor shows line numbers, supports Tab indentation, and saves the active file with Ctrl/⌘ + S.
5. Use **Preview** to inspect the page.
6. Use **Animations** to generate and insert CSS motion effects.
7. Download the changed files from the workspace.

The imported website workspace is currently separate from the native Redro design document. The in-app Code Editor edits the imported website files; it does not modify the running Redro application's own source files. Those source files are maintained in the GitHub repository and should be changed through focused commits and build checks. It does not yet convert every imported HTML element into native canvas nodes.

## 5. Local development

Install Node.js, then run:

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run typecheck
npm test
npm run build
```

The current deployment workflow builds the site and publishes it through GitHub Pages. A successful deployment does not automatically mean that the full test suite has run.

## 6. Data and portability

- Native Redro projects are stored locally in IndexedDB.
- Export a `.redro.json` backup before clearing browser data or changing devices.
- Imported website source edits remain in the Project Workspace until the files are downloaded.
- Generated CSS snippets are inserted into the imported project's CSS file list and included in its in-workspace preview.
- Downloaded website files should be tested together before publishing.

## 7. Current boundaries

- The Animation Studio generates CSS keyframes and reusable CSS snippets; it is not an AI model and does not generate arbitrary source code from natural language.
- The native visual canvas does not yet expose every CSS or JavaScript capability.
- The imported-project workspace edits the imported website files; it is not yet a full visual-to-native-document converter.
- A backend is required for server-side features such as secure authentication, email delivery, private databases, and payments.
