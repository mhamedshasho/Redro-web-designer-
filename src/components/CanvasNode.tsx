import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useEditorStore } from "../store/editor-store";
import type { DocumentNode } from "../model/document";
import { getNodeLabel, shapeClipPaths } from "../model/node-utils";

export default function CanvasNode({ node, zoom, layoutMode, inheritedLocked = false }: { node: DocumentNode; zoom: number; layoutMode: "free" | "flex" | "grid" | "flow"; inheritedLocked?: boolean }) {
  const selectedNodeIds = useEditorStore((state) => state.selectedNodeIds);
  const selectNode = useEditorStore((state) => state.selectNode);
  const updateNodeText = useEditorStore((state) => state.updateNodeText);
  const moveNodes = useEditorStore((state) => state.moveNodes);
  const moveSelectedIntoContainer = useEditorStore((state) => state.moveSelectedIntoContainer);
  const resizeNode = useEditorStore((state) => state.resizeNode);
  const commitHistory = useEditorStore((state) => state.commitHistory);
  const selected = selectedNodeIds.includes(node.id);
  const [editingText, setEditingText] = useState(false);
  const textEditorRef = useRef<HTMLSpanElement | null>(null);
  const effectiveLocked = inheritedLocked || node.locked;

  useEffect(() => {
    if (!editingText || !textEditorRef.current) return;
    textEditorRef.current.focus();
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(textEditorRef.current);
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, [editingText]);
  const dragRef = useRef<{ x: number; y: number; committed: boolean } | null>(null);
  const resizeRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);
  const rotateRef = useRef<{ centerX: number; centerY: number; startAngle: number; rotation: number } | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (editingText || effectiveLocked || event.button !== 0) return;
    event.stopPropagation();
    const previousSelection = useEditorStore.getState().selectedNodeIds;
    if (event.shiftKey) {
      selectNode(node.id, true);
    } else if (!previousSelection.includes(node.id)) {
      selectNode(node.id);
    }
    const ids = useEditorStore.getState().selectedNodeIds;
    if (!ids.includes(node.id) || layoutMode !== "free") return;
    dragRef.current = { x: event.clientX, y: event.clientY, committed: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    (event.currentTarget as HTMLDivElement).dataset.dragIds = ids.join(",");
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = (event.clientX - dragRef.current.x) / zoom;
    const dy = (event.clientY - dragRef.current.y) / zoom;
    if (!dragRef.current.committed) {
      commitHistory();
      dragRef.current.committed = true;
    }
    dragRef.current = { ...dragRef.current, x: event.clientX, y: event.clientY };
    const ids = (event.currentTarget as HTMLDivElement).dataset.dragIds?.split(",").filter(Boolean) ?? [node.id];
    moveNodes(ids, dx, dy);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.committed && useEditorStore.getState().snapEnabled) {
      useEditorStore.getState().snapSelectedToGrid();
    }
    dragRef.current = null;
    delete (event.currentTarget as HTMLDivElement).dataset.dragIds;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const startResize = (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    event.preventDefault();
    if (effectiveLocked) return;
    selectNode(node.id);
    commitHistory();
    resizeRef.current = { x: event.clientX, y: event.clientY, width: node.layout.width, height: node.layout.height };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const resizeMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!resizeRef.current) return;
    resizeNode(
      node.id,
      resizeRef.current.width + (event.clientX - resizeRef.current.x) / zoom,
      resizeRef.current.height + (event.clientY - resizeRef.current.y) / zoom,
    );
  };

  const finishResize = (event: PointerEvent<HTMLButtonElement>) => {
    resizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const startRotate = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (effectiveLocked) return;
    selectNode(node.id);
    commitHistory();
    const rect = event.currentTarget.parentElement!.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    rotateRef.current = {
      centerX,
      centerY,
      startAngle: Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180 / Math.PI,
      rotation: node.layout.rotation,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveRotate = (event: PointerEvent<HTMLButtonElement>) => {
    if (!rotateRef.current) return;
    const angle = Math.atan2(event.clientY - rotateRef.current.centerY, event.clientX - rotateRef.current.centerX) * 180 / Math.PI;
    const rotation = rotateRef.current.rotation + angle - rotateRef.current.startAngle;
    useEditorStore.getState().updateNodeLayout(node.id, { rotation: Math.round(rotation) });
  };

  const finishRotate = (event: PointerEvent<HTMLButtonElement>) => {
    rotateRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  return (
    <div
      className={`canvas-node${selected ? " is-selected" : ""}${effectiveLocked ? " is-locked" : ""}`}
      style={{
        position: layoutMode === "free" ? "absolute" : "relative",
        left: layoutMode === "free" ? node.layout.x : undefined,
        top: layoutMode === "free" ? node.layout.y : undefined,
        width: node.layout.width,
        height: node.layout.height,
        color: node.style.color,
        fontSize: node.style.fontSize,
        fontWeight: node.style.fontWeight,
        fontFamily: node.style.fontFamily,
        fontStyle: node.style.fontStyle ?? "normal",
        textDecoration: node.style.textDecoration ?? "none",
        lineHeight: node.style.lineHeight ?? 1.2,
        letterSpacing: node.style.letterSpacing ?? 0,
        textAlign: node.style.textAlign,
        opacity: node.style.opacity,
        background: node.type === "shape" ? "transparent" : node.style.backgroundColor,
        borderRadius: node.type === "shape" ? 0 : node.style.borderRadius,
        display: node.type === "container" ? (node.layout.mode === "grid" ? "grid" : node.layout.mode === "free" ? "block" : "flex") : "flex",
        flexDirection: node.type === "container" && node.layout.mode === "flex" ? (node.layout.direction ?? "column") : undefined,
        gridTemplateColumns: node.type === "container" && node.layout.mode === "grid" ? `repeat(${node.layout.columns ?? 2}, minmax(0, 1fr))` : undefined,
        gap: node.type === "container" ? (node.layout.gap ?? 12) : undefined,
        padding: node.type === "container" ? (node.layout.padding ?? 12) : undefined,
        justifyContent: node.type === "container" ? (node.layout.justifyContent === "start" ? "flex-start" : node.layout.justifyContent === "end" ? "flex-end" : node.layout.justifyContent ?? "flex-start") : undefined,
        alignItems: node.type === "container" ? (node.layout.alignItems === "start" ? "flex-start" : node.layout.alignItems === "end" ? "flex-end" : node.layout.alignItems ?? "flex-start") : undefined,
        transform: `rotate(${node.layout.rotation}deg)`,
      }}
      onDragOver={(event) => {
        if (node.type === "container" && Array.from(event.dataTransfer.types).includes("application/x-redro-node")) {
          event.preventDefault();
          event.stopPropagation();
          event.dataTransfer.dropEffect = "move";
        }
      }}
      onDrop={(event) => {
        if (node.type !== "container") return;
        const sourceId = event.dataTransfer.getData("application/x-redro-node");
        if (!sourceId || sourceId === node.id) return;
        event.preventDefault();
        event.stopPropagation();
        useEditorStore.getState().selectNode(sourceId);
        moveSelectedIntoContainer(node.id);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={() => {
        if (node.type !== "text" || effectiveLocked) return;
        commitHistory();
        setEditingText(true);
      }}
      role="button"
      tabIndex={0}
      aria-label={getNodeLabel(node)}
      aria-pressed={selected}
    >
      {node.type === "shape" ? <div className="shape-visual" style={{ background: node.style.backgroundColor, borderRadius: node.layout.shapeKind === "ellipse" ? "50%" : node.style.borderRadius, clipPath: shapeClipPaths[node.layout.shapeKind ?? "rectangle"] }} /> : node.type === "image" ? <img className="node-image" src={node.text} alt={node.name} draggable={false} style={{ objectFit: node.layout.imageFit ?? "contain", objectPosition: `${node.layout.imagePositionX ?? 50}% ${node.layout.imagePositionY ?? 50}%`, borderRadius: node.style.borderRadius }} /> : node.type !== "container" && <span ref={textEditorRef} className="node-content" contentEditable={node.type === "text" && editingText} suppressContentEditableWarning onBlur={(event) => { const nextText = event.currentTarget.innerText; if (nextText !== node.text) updateNodeText(node.id, nextText); setEditingText(false); }} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); event.currentTarget.innerText = node.text; event.currentTarget.blur(); } else if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.blur(); } }}>{node.text}</span>}
      {node.children.filter((child) => child.visible).map((child) => <CanvasNode key={child.id} node={child} zoom={zoom} layoutMode={node.layout.mode} inheritedLocked={effectiveLocked} />)}
      {selected && !effectiveLocked && (
        <>
        <button
          className="rotate-handle"
          type="button"
          aria-label="Rotate element"
          onPointerDown={startRotate}
          onPointerMove={moveRotate}
          onPointerUp={finishRotate}
          onPointerCancel={finishRotate}
        />
        <button
          className="resize-handle"
          type="button"
          aria-label="Resize element"
          onPointerDown={startResize}
          onPointerMove={resizeMove}
          onPointerUp={finishResize}
          onPointerCancel={finishResize}
        />
        </>
      )}
    </div>
  );
}
