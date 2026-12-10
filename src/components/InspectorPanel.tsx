import type { DocumentNode, NodeLayout, NodeStyle, PageLayout } from "../model/document";
import { useEditorStore } from "../store/editor-store";
import LayerTreeItem from "./LayerTreeItem";

type InspectorPanelProps = {
  selectedNodeIds: string[];
  selectedNode?: DocumentNode;
  selectedTargetContainer?: DocumentNode;
  pageLayout: PageLayout;
  nodes: DocumentNode[];
  imageAssets: DocumentNode[];
  onGroupSelected: () => void;
  onUnonGroupSelected: () => void;
  onMoveSelectedIntoContainer: (id: string) => void;
  onUpdatePageLayout: (patch: Partial<PageLayout>) => void;
  onUpdateNodeLayout: (id: string, patch: Partial<NodeLayout>) => void;
  onUpdateNodeStyle: (id: string, patch: Partial<NodeStyle>) => void;
  onReplaceImage: (id: string) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
};

export default function InspectorPanel({
  selectedNodeIds,
  selectedNode,
  selectedTargetContainer,
  pageLayout,
  nodes,
  imageAssets,
  onGroupSelected,
  onUnonGroupSelected,
  onMoveSelectedIntoContainer,
  onUpdatePageLayout,
  onUpdateNodeLayout,
  onUpdateNodeStyle,
  onReplaceImage,
  onDuplicateSelected,
  onDeleteSelected,
}: InspectorPanelProps) {
  return <aside className="inspector">
          <div className="panel-heading"><span>Design panel</span><small>Properties · Layers · Assets</small></div>
          <div className="page-layout-panel">
            <div className="layers-heading">Arrange elements <span>{selectedNodeIds.length} selected</span></div>
            <div className="inspector-actions">
              <button type="button" disabled={selectedNodeIds.length < 2} onClick={onGroupSelected}>Group</button>
              <button type="button" disabled={selectedNode?.type !== "container"} onClick={unonGroupSelected}>Ungroup</button>
              <button type="button" disabled={!selectedTargetContainer || selectedNodeIds.length < 2 || pageLayout.mode !== "free"} onClick={() => selectedTargetContainer && onMoveSelectedIntoContainer(selectedTargetContainer.id)}>Move into selected container</button>
              <small className="muted">Select source layers and a target container with Shift. Reparenting currently requires Free page positioning.</small>
            </div>
          </div>
          <div className="page-layout-panel">
            <div className="layers-heading">Page layout <span>Whole page</span></div>
            <label><small>Layout mode</small><select value={pageLayout.mode} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ mode: event.target.value as "free" | "flex" | "grid" | "flow" })}><option value="free">Free positioning</option><option value="flex">Flexbox</option><option value="grid">CSS Grid</option><option value="flow">Flow</option></select></label>
            {pageLayout.mode !== "free" && <>
              <div className="property-grid">
                <label><small>Gap</small><input type="number" min="0" max="200" value={pageLayout.gap} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ gap: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
                <label><small>Padding</small><input type="number" min="0" max="200" value={pageLayout.padding} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ padding: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
              </div>
              {pageLayout.mode === "flex" && <label><small>Direction</small><select value={pageLayout.direction} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ direction: event.target.value as "row" | "column" })}><option value="row">Horizontal</option><option value="column">Vertical</option></select></label>}
              {pageLayout.mode === "grid" && <label><small>Columns</small><input type="number" min="1" max="12" value={pageLayout.columns} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ columns: Math.max(1, Math.min(12, Number(event.target.value))) })} /></label>}
              <div className="property-grid">
                <label><small>Justify</small><select value={pageLayout.justifyContent} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ justifyContent: event.target.value as typeof pageLayout.justifyContent })}><option value="start">Start</option><option value="center">Center</option><option value="end">End</option><option value="space-between">Space between</option><option value="space-around">Space around</option></select></label>
                <label><small>Align items</small><select value={pageLayout.alignItems} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdatePageLayout({ alignItems: event.target.value as typeof pageLayout.alignItems })}><option value="start">Start</option><option value="center">Center</option><option value="end">End</option><option value="stretch">Stretch</option></select></label>
              </div>
            </>}
          </div>
          {selectedNode ? (
            <div className="inspector-content">
              <span className="field-label">Selected element</span>
              <div className="selected-type">{selectedNode.type.toUpperCase()}</div>
              {selectedNode.type === "container" && <>
                <span className="field-label">Container layout</span>
                <label><small>Layout mode</small><select value={selectedNode.layout.mode} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { mode: event.target.value as "free" | "flex" | "grid" | "flow" })}><option value="free">Free positioning</option><option value="flex">Flexbox</option><option value="grid">CSS Grid</option><option value="flow">Flow</option></select></label>
                {selectedNode.layout.mode !== "free" && <>
                  <div className="property-grid">
                    <label><small>Gap</small><input type="number" min="0" max="200" value={selectedNode.layout.gap ?? 12} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { gap: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
                    <label><small>Padding</small><input type="number" min="0" max="200" value={selectedNode.layout.padding ?? 12} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { padding: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
                  </div>
                  {selectedNode.layout.mode === "flex" && <label><small>Direction</small><select value={selectedNode.layout.direction ?? "column"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { direction: event.target.value as "row" | "column" })}><option value="row">Horizontal</option><option value="column">Vertical</option></select></label>}
                  {selectedNode.layout.mode === "grid" && <label><small>Columns</small><input type="number" min="1" max="12" value={selectedNode.layout.columns ?? 2} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { columns: Math.max(1, Math.min(12, Number(event.target.value))) })} /></label>}
                  <div className="property-grid">
                    <label><small>Justify</small><select value={selectedNode.layout.justifyContent ?? "start"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { justifyContent: event.target.value as "start" | "center" | "end" | "space-between" | "space-around" })}><option value="start">Start</option><option value="center">Center</option><option value="end">End</option><option value="space-between">Space between</option><option value="space-around">Space around</option></select></label>
                    <label><small>Align items</small><select value={selectedNode.layout.alignItems ?? "start"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { alignItems: event.target.value as "start" | "center" | "end" | "stretch" })}><option value="start">Start</option><option value="center">Center</option><option value="end">End</option><option value="stretch">Stretch</option></select></label>
                  </div>
                </>}
              </>}

              {selectedNode.type === "shape" && <>
                <span className="field-label">Shape type</span>
                <select value={selectedNode.layout.shapeKind ?? "rectangle"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { shapeKind: event.target.value as NonNullable<DocumentNode["layout"]["shapeKind"]> })}>
                  <option value="rectangle">Rectangle</option>
                  <option value="ellipse">Ellipse / Circle</option>
                  <option value="triangle">Triangle</option>
                  <option value="diamond">Diamond</option>
                  <option value="pentagon">Pentagon</option>
                  <option value="star">Star</option>
                  <option value="line">Line</option>
                  <option value="arrow">Arrow</option>
                </select>
                <span className="field-label">Shape appearance</span>
                <label><small>Corner radius</small><input type="number" min="0" max="200" value={selectedNode.style.borderRadius} disabled={selectedNode.layout.shapeKind === "ellipse"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { borderRadius: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
              </>}
              {selectedNode.type === "image" ? <>
                <span className="field-label">Image asset</span>
                <button type="button" className="inspector-reset" onClick={() => onReplaceImage(selectedNode.id)}>Replace image</button>
                <span className="asset-filename">{selectedNode.name}</span>
                <span className="field-label">Image fit</span>
                <select value={selectedNode.layout.imageFit ?? "contain"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { imageFit: event.target.value as "contain" | "cover" | "fill" })}><option value="contain">Contain</option><option value="cover">Cover / Crop</option><option value="fill">Stretch</option></select>
                <span className="field-label">Crop position</span>
                <label><small>Horizontal</small><input type="range" min="0" max="100" value={selectedNode.layout.imagePositionX ?? 50} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { imagePositionX: Number(event.target.value) })} /></label>
                <label><small>Vertical</small><input type="range" min="0" max="100" value={selectedNode.layout.imagePositionY ?? 50} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { imagePositionY: Number(event.target.value) })} /></label>
                <button type="button" className="inspector-reset" onClick={() => { useEditorStore.getState().commitHistory(); onUpdateNodeLayout(selectedNode.id, { imagePositionX: 50, imagePositionY: 50 }); }}>Reset crop position</button>
              </> : <>
                <span className="field-label">Content</span>
                <textarea
                  value={selectedNode.text}
                  onFocus={() => useEditorStore.getState().commitHistory()}
                  onChange={(event) => useEditorStore.getState().updateNodeText(selectedNode.id, event.target.value)}
                  rows={3}
                />
              </>}
              <span className="field-label">Position & Size</span>
              <div className="property-grid">
                <label><small>X</small><input type="number" value={Math.round(selectedNode.layout.x)} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { x: Number(event.target.value) })} /></label>
                <label><small>Y</small><input type="number" value={Math.round(selectedNode.layout.y)} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { y: Number(event.target.value) })} /></label>
                <label><small>W</small><input type="number" min="24" value={Math.round(selectedNode.layout.width)} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { width: Number(event.target.value) })} /></label>
                <label><small>H</small><input type="number" min="24" value={Math.round(selectedNode.layout.height)} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { height: Number(event.target.value) })} /></label>
              </div>
              <span className="field-label">Rotation</span>
              <input className="rotation-input" type="number" value={selectedNode.layout.rotation} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeLayout(selectedNode.id, { rotation: Number(event.target.value) })} />
              {selectedNode.type === "text" && <>
                <span className="field-label">Typography</span>
                <label><small>Font family</small><select value={selectedNode.style.fontFamily} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { fontFamily: event.target.value })}>
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Arial, sans-serif">Arial</option>
                  <option value="Helvetica, sans-serif">Helvetica</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="'Times New Roman', serif">Times New Roman</option>
                  <option value="'Courier New', monospace">Courier New</option>
                  <option value="Verdana, sans-serif">Verdana</option>
                  <option value="Tahoma, sans-serif">Tahoma</option>
                  <option value="system-ui, sans-serif">System UI</option>
                </select></label>
                <div className="property-grid">
                  <label><small>Weight</small><select value={selectedNode.style.fontWeight} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { fontWeight: Number(event.target.value) })}><option value="300">Light</option><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semi bold</option><option value="700">Bold</option><option value="800">Extra bold</option><option value="900">Black</option></select></label>
                  <label><small>Style</small><select value={selectedNode.style.fontStyle ?? "normal"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { fontStyle: event.target.value as "normal" | "italic" })}><option value="normal">Normal</option><option value="italic">Italic</option></select></label>
                </div>
                <div className="property-grid">
                  <label><small>Decoration</small><select value={selectedNode.style.textDecoration ?? "none"} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { textDecoration: event.target.value as "none" | "underline" | "line-through" })}><option value="none">None</option><option value="underline">Underline</option><option value="line-through">Strike through</option></select></label>
                  <label><small>Line height</small><input type="number" min="0.8" max="3" step="0.1" value={selectedNode.style.lineHeight ?? 1.2} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { lineHeight: Math.max(0.8, Math.min(3, Number(event.target.value))) })} /></label>
                </div>
                <label><small>Letter spacing</small><input type="number" min="-5" max="30" step="0.5" value={selectedNode.style.letterSpacing ?? 0} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { letterSpacing: Math.max(-5, Math.min(30, Number(event.target.value))) })} /></label>
              </>}
              <span className="field-label">Appearance</span>
              <div className="style-grid">
                <label><small>Text color</small><input type="color" value={selectedNode.style.color} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { color: event.target.value })} /></label>
                <label><small>Background</small><input type="color" value={selectedNode.style.backgroundColor === "transparent" ? "#202027" : selectedNode.style.backgroundColor} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { backgroundColor: event.target.value })} /></label>
                <label><small>Font size</small><input type="number" min="8" max="160" value={selectedNode.style.fontSize} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { fontSize: Math.max(8, Math.min(160, Number(event.target.value))) })} /></label>
                <label><small>Corner radius</small><input type="number" min="0" max="200" value={selectedNode.style.borderRadius} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { borderRadius: Math.max(0, Math.min(200, Number(event.target.value))) })} /></label>
                <label><small>Opacity</small><input type="range" min="0.1" max="1" step="0.05" value={selectedNode.style.opacity} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { opacity: Number(event.target.value) })} /></label>
                <label><small>Alignment</small><select value={selectedNode.style.textAlign} onFocus={() => useEditorStore.getState().commitHistory()} onChange={(event) => onUpdateNodeStyle(selectedNode.id, { textAlign: event.target.value as "left" | "center" | "right" })}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
              </div>
              <div className="inspector-actions">
                <button type="button" onClick={onDuplicateSelected}>Duplicate</button>
                <button type="button" onClick={onDeleteSelected}>Delete</button>
              </div>
            </div>
          ) : (
            <div className="inspector-empty">
              <div className="inspector-icon">◇</div>
              <strong>No element selected</strong>
              <p>Select an element on the canvas to edit its properties.</p>
            </div>
          )}
          <div className="assets-panel">
            <div className="layers-heading">Images <span>{imageAssets.length} on this page</span></div>
            {imageAssets.length === 0 ? <p className="assets-empty">Images added to this page will appear here.</p> : imageAssets.map((asset) => (
              <div className={`asset-row${selectedNodeIds.includes(asset.id) ? " selected" : ""}`} key={asset.id}>
                <button type="button" className="asset-select" onClick={() => useEditorStore.getState().selectNode(asset.id)}>
                  <img src={asset.text} alt="" />
                  <span>{asset.name}</span>
                </button>
                <button type="button" className="asset-replace" title="Replace image" aria-label={`Replace ${asset.name}`} onClick={() => onReplaceImage(asset.id)}>↻</button>
              </div>
            ))}
          </div>
          <div className="layers-panel">
            <div className="layers-heading">Layers <span>{nodes.reduce((total, node) => {
              const countTree = (item: DocumentNode): number => 1 + item.children.reduce((sum, child) => sum + countTree(child), 0);
              return total + countTree(node);
            }, 0)}</span></div>
            {[...nodes].reverse().map((node) => <LayerTreeItem key={node.id} node={node} />)}
          </div>
        </aside>;
}
