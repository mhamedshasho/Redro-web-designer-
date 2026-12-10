import { useEffect, useMemo, useRef, useState } from "react";
import AnimationStudio from "./AnimationStudio";
import { buildPreview } from "./project-preview";
import CodeEditor from "./CodeEditor";

export type ProjectFile = { path: string; content: string; kind: "html" | "css" | "js" | "asset" };
type SelectedElement = { id: string; tag: string; text: string; color: string; background: string; fontSize: string; width: string; height: string };


export default function ProjectCodeStudio({ initialFiles, onClose }: { initialFiles: ProjectFile[]; onClose: () => void }) {
  const [files, setFiles] = useState(initialFiles);
  const [activePath, setActivePath] = useState(initialFiles.find((file) => file.kind === "html")?.path ?? initialFiles[0]?.path ?? "");
  const [view, setView] = useState<"code" | "visual" | "preview" | "animations">("visual");
  const [minimized, setMinimized] = useState(false);
  const [selected, setSelected] = useState<SelectedElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const activeFile = files.find((file) => file.path === activePath);
  const htmlPath = files.find((file) => file.kind === "html")?.path ?? activePath;
  const preview = useMemo(() => buildPreview(files, htmlPath), [files, htmlPath]);
  const dirty = files.some((file) => file.content !== initialFiles.find((original) => original.path === file.path)?.content) || files.length !== initialFiles.length;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow || event.data?.source !== "redro-project-editor") return;
      if (event.data.type === "select") setSelected(event.data.payload as SelectedElement);
      if (event.data.type === "export") {
        setFiles((current) => current.map((file) => file.path === htmlPath ? { ...file, content: event.data.payload as string } : file));
        window.alert("Visual changes applied to the HTML source. Download the updated HTML file to save it.");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage({ source: "redro-parent-editor", type: "mode", enabled: view === "visual" }, "*");
  }, [view, preview, minimized]);

  const updateActive = (content: string) => setFiles((current) => current.map((file) => file.path === activePath ? { ...file, content } : file));
  const insertCss = (snippet: string) => {
    setFiles((current) => {
      const index = current.findIndex((file) => file.kind === "css");
      if (index < 0) return [...current, { path: "styles/animations.css", kind: "css", content: snippet }];
      return current.map((file, fileIndex) => fileIndex === index
        ? { ...file, content: `${file.content.trimEnd()}\n\n${snippet}\n` }
        : file);
    });
  };
  const updateElement = (property: string, value: string) => iframeRef.current?.contentWindow?.postMessage({ source: "redro-parent-editor", type: "update", payload: { property, value } }, "*");
  const downloadFile = async (file: ProjectFile) => {
    const blob = file.kind === "asset" && file.content.startsWith("data:")
      ? await (await fetch(file.content)).blob()
      : new Blob([file.content], { type: file.kind === "html" ? "text/html;charset=utf-8" : file.kind === "css" ? "text/css;charset=utf-8" : file.kind === "js" ? "text/javascript;charset=utf-8" : "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file.path.split("/").pop() || "project-file";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  };

  if (minimized) return <button className="project-studio-restore" type="button" onClick={() => setMinimized(false)}>REDRO PROJECT · {dirty ? "● " : ""}Restore editor</button>;

  return <div className="project-studio-backdrop">
    <section className="project-studio" role="dialog" aria-modal="true" aria-label="External website project workspace">
      <header className="project-studio-header">
        <div><strong>REDRO <span>PROJECT WORKSPACE</span></strong><small>{files.length} files · {dirty ? "Unsaved changes" : "Original files loaded"} · Current Redro project remains open</small></div>
        <div className="project-studio-actions">
          <button type="button" onClick={() => setView("visual")} className={view === "visual" ? "active" : ""}>Visual edit</button>
          <button type="button" onClick={() => setView("code")} className={view === "code" ? "active" : ""}>Code editor</button>
          <button type="button" onClick={() => setView("preview")} className={view === "preview" ? "active" : ""}>Preview</button>\n          <button type="button" onClick={() => setView("animations")} className={view === "animations" ? "active" : ""}>Animations</button>
          <button type="button" onClick={() => setMinimized(true)}>Minimize</button>
          <button type="button" onClick={() => { if (!dirty || window.confirm("Close without saving your edits?")) onClose(); }}>Close</button>
        </div>
      </header>
      <div className="project-studio-body">
        <aside className="project-file-list">
          <strong>PROJECT FILES</strong>
          {files.map((file) => <button type="button" key={file.path} className={file.path === activePath ? "selected" : ""} onClick={() => { setActivePath(file.path); setSelected(null); setView("code"); }}>
            <span>{file.kind === "html" ? "⌑" : file.kind === "css" ? "◇" : file.kind === "js" ? "JS" : "▧"}</span>{file.path}
          </button>)}
          <p>Open a second project without replacing the Redro design currently in the background.</p>
        </aside>
        <main className="project-studio-main">
          {view === "code" ? <>
            <div className="project-editor-heading"><span>{activePath || "Select a file"}</span>{activeFile && <button type="button" onClick={() => downloadFile(activeFile)}>Download file</button>}</div>
            {activeFile && activeFile.kind !== "asset" ? <CodeEditor path={activePath} language={activeFile.kind} value={activeFile.content} onChange={updateActive} onSave={() => void downloadFile(activeFile)} /> : <div className="project-asset-message">Supporting assets remain listed and preserved. Text editing is available for HTML, CSS and JavaScript files.</div>}
          </> : view === "animations" ? <AnimationStudio onInsert={insertCss} /> : <>
            <div className="project-editor-heading"><span>{view === "visual" ? "Select an element in the page to edit its appearance" : "Visitor preview"}</span></div>
            <iframe ref={iframeRef} className="project-live-preview" title="Website visual editor preview" sandbox="allow-scripts allow-forms allow-modals" srcDoc={preview} />
          </>}
        </main>
        {view === "visual" && <aside className="project-inspector">
          <strong>ELEMENT PROPERTIES</strong>
          {selected ? <>
            <small>{selected.tag.toUpperCase()} · {selected.id}</small>
            <label>Text / Content<input value={selected.text} onChange={(event) => { setSelected({ ...selected, text: event.target.value }); updateElement("text", event.target.value); }} /></label>
            <label>Text color<input type="color" value={/^#[0-9a-f]{6}$/i.test(selected.color) ? selected.color : "#222222"} onChange={(event) => { setSelected({ ...selected, color: event.target.value }); updateElement("color", event.target.value); }} /></label>
            <label>Background<input type="color" value={/^#[0-9a-f]{6}$/i.test(selected.background) ? selected.background : "#ffffff"} onChange={(event) => { setSelected({ ...selected, background: event.target.value }); updateElement("backgroundColor", event.target.value); }} /></label>
            <label>Font size<input value={selected.fontSize} onChange={(event) => { setSelected({ ...selected, fontSize: event.target.value }); updateElement("fontSize", event.target.value); }} /></label>
            <label>Width<input value={selected.width} onChange={(event) => { setSelected({ ...selected, width: event.target.value }); updateElement("width", event.target.value); }} /></label>
            <label>Height<input value={selected.height} onChange={(event) => { setSelected({ ...selected, height: event.target.value }); updateElement("height", event.target.value); }} /></label>
          </> : <p>Click any visible element in the page to select it and edit its text, colors, size and dimensions.</p>}
          <button type="button" onClick={() => iframeRef.current?.contentWindow?.postMessage({ source: "redro-parent-editor", type: "export" }, "*")}>Apply visual edits to HTML</button>
          <small>Apply visual edits to write them into the HTML source, then download the updated file.</small>
        </aside>}
      </div>
      <footer className="project-studio-footer">
        <span>{view === "visual" ? "Visual selection is active. Switch to Preview to test links and page behavior." : view === "animations" ? "Generated CSS is added to this imported project and included in its live preview." : "Your current Redro design project is kept separately from this imported project."}</span>
        <div>{files.map((file) => <button key={file.path} type="button" onClick={() => downloadFile(file)}>Save {file.path.split("/").pop()}</button>)}</div>
      </footer>
    </section>
  </div>;
}
