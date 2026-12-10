# Redro Web Designer — Development and Repair Guide

## 1. Keep changes modular

Make each feature live in the smallest responsible module. Avoid adding unrelated behavior to `src/App.tsx`.

Recommended boundaries:

- Document types and validation: `src/model/`
- Editing actions and history: `src/store/`
- Browser persistence: `src/storage/`
- Rendering and export: `src/export/`
- Standalone interface features: `src/components/`
- Canvas node behavior: `src/components/CanvasNode.tsx`
- Recursive layers: `src/components/LayerTreeItem.tsx`
- Inspector and property controls: `src/components/InspectorPanel.tsx`
- Imported website source editing: `src/components/CodeEditor.tsx`
- Animation Studio styling: `src/components/animation-studio.css`
- Code editor styling: `src/components/code-editor.css`
- Imported website preview generation: `src/components/project-preview.ts`
- Shared imported project types: `src/components/project-types.ts`
- Shared document node helpers: `src/model/node-utils.ts`
- Project validation and node lookup: `src/model/project-utils.ts`
- Startup and autosave lifecycle: `src/app/useProjectPersistence.ts`
- Keyboard commands: `src/app/useEditorKeyboardShortcuts.ts`
- Global and feature styles: `src/styles.css` until styles are split into component stylesheets
- Tests: next to the module or in its existing test file
- Product and developer documentation: `docs/`

The main App component still coordinates page-level workflows, inspector controls, file import/export, and the main workspace shell. Canvas node interactions, recursive layer rows, inspector controls, imported project preview generation, the imported-project code editor, startup/autosave, and keyboard shortcuts are now separate modules. Continue extracting one stable feature at a time, preserve existing props and store contracts, and add tests before changing shared behavior.

## 2. Repair workflow

1. Reproduce the issue and record the exact steps.
2. Identify the owning module using the repository map in `PROJECT-GUIDE.md`.
3. Read the relevant model, store action, renderer/exporter, and tests before editing.
4. Make the smallest isolated change.
5. Add or update a regression test for the reported behavior.
6. Run:

```bash
npm run typecheck
npm test
npm run build
```

7. Review the diff and test the affected workflow in the browser.
8. Commit with a message describing one logical change.
9. Confirm the GitHub Actions build and deployment status before calling the change deployed.

Do not claim tests passed unless the commands actually ran successfully.

## 3. Safe change boundaries

- Do not change the document schema without a schema version and migration plan.
- Do not write editor-only selection or hover state into the website document.
- Keep IndexedDB operations behind the storage module.
- Keep project mutations in the Zustand store.
- Keep export rules in the export module and test generated output.
- Preserve unknown imported files and assets when editing an imported website.
- Validate user-provided values before placing them into generated HTML, CSS, or JavaScript.
- Never put private API keys or secrets into browser code.
- Do not silently replace the active Redro project when opening an external website.

## 4. Organize code for review

Prefer small modules with one clear responsibility. For example, animation generation belongs in `AnimationStudio.tsx`, not in the main canvas component. Keep generated CSS templates close to the feature that owns them. Keep reusable document operations in the store or model layer rather than duplicating them across buttons.

When a feature becomes large, split it into:

- UI component
- typed data/model
- pure generation or transformation functions
- tests
- concise documentation

## 5. Suggested future structure

```text
src/
  app/
    App.tsx
  components/
    editor/
      EditorToolbar.tsx
      CanvasNode.tsx
      LayerTreeItem.tsx
      CanvasWorkspace.tsx
      InspectorPanel.tsx
      LayersPanel.tsx
    code/
      ProjectCodeStudio.tsx
      CodeBlock.tsx
      project-preview.ts
      project-types.ts
    animation/
      AnimationStudio.tsx
      animation-presets.ts
      animation-generator.ts
  model/
  store/
  storage/
  export/
  test/
docs/
```

This is a target structure for gradual refactoring, not a claim that every listed file already exists.

## 6. Pull request / commit checklist

- [ ] One focused change per commit
- [ ] Existing project import/export remains compatible
- [ ] No loss of local IndexedDB projects
- [ ] TypeScript passes
- [ ] Relevant regression tests pass
- [ ] Production build passes
- [ ] Mobile and desktop layouts checked when UI changes
- [ ] Documentation updated
- [ ] GitHub Actions result checked
