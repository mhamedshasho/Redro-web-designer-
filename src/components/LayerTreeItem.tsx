import { useState } from "react";
import { useEditorStore } from "../store/editor-store";
import type { DocumentNode } from "../model/document";
import { getNodeLabel } from "../model/node-utils";

export default function LayerTreeItem({ node, depth = 0 }: { node: DocumentNode; depth?: number }) {
  const [expanded, setExpanded] = useState(true);
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selected = selectedNodeIds.includes(node.id);
  const hasChildren = node.children.length > 0;
  const selectNode = useEditorStore((state) => state.selectNode);
  const toggleNodeVisibility = useEditorStore((state) => state.toggleNodeVisibility);
  const toggleNodeLock = useEditorStore((state) => state.toggleNodeLock);
  const moveLayer = useEditorStore((state) => state.moveLayer);

  return (
    <div className="layer-tree-item">
      <div className={selected ? "layer-row selected" : "layer-row"} style={{ paddingLeft: 4 + depth * 14 }}>
        <button className="layer-expand" type="button" aria-label={expanded ? "Collapse children" : "Expand children"} disabled={!hasChildren} onClick={() => setExpanded((value) => !value)}>{hasChildren ? (expanded ? "▾" : "▸") : "·"}</button>
        <button className="layer-select" type="button" draggable onDragStart={(event) => { event.dataTransfer.setData("application/x-redro-node", node.id); event.dataTransfer.effectAllowed = "move"; }} onClick={(event) => selectNode(node.id, event.shiftKey)}>
          <span>{node.type === "text" ? "T" : node.type === "container" ? "▣" : node.type === "image" ? "▧" : "◇"}</span>
          <span className="layer-name">{getNodeLabel(node)}</span>
        </button>
        <button className="layer-action" type="button" aria-label={node.visible ? "Hide layer" : "Show layer"} onClick={() => toggleNodeVisibility(node.id)}>{node.visible ? "◉" : "○"}</button>
        <button className={node.locked ? "layer-action locked" : "layer-action"} type="button" aria-label={node.locked ? "Unlock layer" : "Lock layer"} onClick={() => toggleNodeLock(node.id)}>{node.locked ? "▣" : "▢"}</button>
        <button className="layer-action" type="button" aria-label="Bring layer forward" onClick={() => moveLayer(node.id, "forward")}>↑</button>
        <button className="layer-action" type="button" aria-label="Send layer backward" onClick={() => moveLayer(node.id, "backward")}>↓</button>
      </div>
      {hasChildren && expanded && <div className="layer-children">{node.children.map((child) => <LayerTreeItem key={child.id} node={child} depth={depth + 1} />)}</div>}
    </div>
  );
}
