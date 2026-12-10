import { useEffect, useRef, useState } from "react";
import grapesjs, { type Editor } from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import "./grapes-studio.css";

type Props = { onOpenLegacy: () => void };

const starterMarkup = `
  <header class="site-nav">
    <a class="brand" href="#">NOVA<span>.</span></a>
    <nav><a href="#features">Features</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
    <a class="nav-cta" href="#contact">Get started</a>
  </header>
  <main>
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">BUILD SOMETHING GREAT</p>
        <h1>Your next big idea starts here.</h1>
        <p class="hero-description">Create a beautiful online presence with a website that feels unmistakably yours.</p>
        <a class="primary-link" href="#features">Explore the site</a>
      </div>
      <div class="hero-art"><div class="art-card"><span>✦</span><strong>Make it<br/>remarkable.</strong><small>DESIGN / CREATE / GROW</small></div></div>
    </section>
    <section id="features" class="features">
      <p class="eyebrow">WHY CHOOSE US</p><h2>Everything you need to move forward.</h2>
      <div class="feature-grid">
        <article><b>01</b><h3>Thoughtful design</h3><p>Clear layouts and a consistent visual language.</p></article>
        <article><b>02</b><h3>Made for everyone</h3><p>A responsive experience across every screen.</p></article>
        <article><b>03</b><h3>Ready to grow</h3><p>A flexible foundation for your next chapter.</p></article>
      </div>
    </section>
    <footer id="contact"><strong>Let's make it happen.</strong><a href="mailto:hello@example.com">Get in touch ↗</a></footer>
  </main>
`;

const starterCss = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Inter, Arial, sans-serif; color: #18181b; background: #fff; }
  .site-nav { height: 82px; padding: 0 8%; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; }
  .brand { color: #18181b; font-size: 24px; font-weight: 900; letter-spacing: -1px; text-decoration: none; }
  .brand span { color: #ef3340; }
  .site-nav nav { display: flex; gap: 34px; }
  .site-nav nav a { color: #52525b; text-decoration: none; font-size: 14px; }
  .nav-cta,.primary-link { padding: 13px 20px; border-radius: 6px; background: #ef3340; color: white; text-decoration: none; font-size: 13px; font-weight: 700; }
  .hero { min-height: 570px; padding: 80px 10%; display: grid; grid-template-columns: 1.05fr .95fr; align-items: center; gap: 50px; background: #fafafa; }
  .eyebrow { color: #ef3340; font-size: 11px; font-weight: 800; letter-spacing: 2px; }
  .hero h1 { max-width: 580px; margin: 18px 0; font-size: clamp(42px,6vw,72px); line-height: 1.02; letter-spacing: -3px; }
  .hero-description { max-width: 440px; margin: 0 0 30px; color: #71717a; font-size: 17px; line-height: 1.8; }
  .hero-art { min-height: 360px; display: grid; place-items: center; background: #f3d7d7; border-radius: 14px; }
  .art-card { width: 72%; min-height: 260px; padding: 30px; display: flex; flex-direction: column; justify-content: space-between; background: #ef3340; color: white; transform: rotate(-5deg); box-shadow: 0 25px 50px #9f263333; }
  .art-card span { font-size: 40px; }.art-card strong { font-size: 34px; line-height: 1.05; }.art-card small { font-size: 9px; letter-spacing: 2px; }
  .features { padding: 90px 10%; }.features h2 { max-width: 600px; font-size: 42px; letter-spacing: -1.5px; }
  .feature-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 18px; margin-top: 45px; }
  .feature-grid article { padding: 28px; border: 1px solid #eee; border-radius: 10px; }.feature-grid b { color: #ef3340; }.feature-grid h3 { font-size: 19px; }.feature-grid p { color: #71717a; line-height: 1.7; }
  footer { padding: 42px 10%; display: flex; justify-content: space-between; align-items: center; background: #18181b; color: white; }footer strong { font-size: 24px; }footer a { color: #ff7b83; }
  @media(max-width:700px) { .site-nav { padding: 0 5%; }.site-nav nav { display:none; }.hero { grid-template-columns:1fr; padding:55px 7%; }.hero-art { min-height:280px; }.features { padding:60px 7%; }.features h2 { font-size:32px; }.feature-grid { grid-template-columns:1fr; }footer { padding:30px 7%; flex-direction:column; align-items:flex-start; gap:18px; } }
`;

export default function GrapesStudio({ onOpenLegacy }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Editor | null>(null);
  const [saved, setSaved] = useState(true);
  const [device, setDevice] = useState("Desktop");
  const [projectName, setProjectName] = useState("Untitled Website");
  const [notice, setNotice] = useState("Ready to design");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hostRef.current || editorRef.current) return;
    const editor = grapesjs.init({
      container: hostRef.current,
      height: "100%",
      width: "auto",
      fromElement: false,
      storageManager: false,
      selectorManager: { componentFirst: true },
      deviceManager: {
        devices: [
          { name: "Desktop", width: "" },
          { name: "Tablet", width: "768px", widthMedia: "992px" },
          { name: "Mobile", width: "375px", widthMedia: "480px" }
        ]
      },
      blockManager: { appendTo: "#redro-blocks" },
      layerManager: { appendTo: "#redro-layers" },
      styleManager: {
        appendTo: "#redro-styles",
        sectors: [
          { name: "Layout", open: true, properties: ["display", "flex-direction", "justify-content", "align-items", "gap", "width", "height", "max-width", "min-height", "margin", "padding"] },
          { name: "Typography", open: false, properties: ["font-family", "font-size", "font-weight", "color", "line-height", "letter-spacing", "text-align"] },
          { name: "Appearance", open: false, properties: ["background-color", "background", "border", "border-radius", "box-shadow", "opacity"] },
          { name: "Advanced", open: false, properties: ["position", "top", "right", "bottom", "left", "z-index", "overflow"] }
        ]
      },
      panels: { defaults: [] },
      canvas: { styles: [] }
    });
    editorRef.current = editor;
    editor.setComponents(starterMarkup);
    editor.setStyle(starterCss);
    const blocks = editor.BlockManager;
    blocks.add("section", { label: "Section", category: "Layout", content: "<section style='padding:64px 8%;min-height:220px'><h2>New section</h2><p>Start writing here.</p></section>" });
    blocks.add("two-columns", { label: "Two columns", category: "Layout", content: "<section style='display:grid;grid-template-columns:1fr 1fr;gap:24px;padding:48px'><div><h2>Column one</h2><p>Add your content.</p></div><div><h2>Column two</h2><p>Add your content.</p></div></section>" });
    blocks.add("heading", { label: "Heading", category: "Basic", content: "<h2 style='font-size:36px'>Your heading</h2>" });
    blocks.add("text", { label: "Text", category: "Basic", content: "<p style='line-height:1.7'>Write something meaningful for your visitors.</p>" });
    blocks.add("button", { label: "Button", category: "Basic", content: "<a href='#' style='display:inline-block;padding:13px 22px;background:#ef3340;color:#fff;text-decoration:none;border-radius:6px'>Learn more</a>" });
    blocks.add("image", { label: "Image", category: "Basic", content: { type: "image" } });
    blocks.add("card", { label: "Card", category: "Components", content: "<article style='padding:24px;border:1px solid #e5e5e5;border-radius:12px'><h3>Card title</h3><p>Describe your service or feature.</p></article>" });
    blocks.add("navigation", { label: "Navigation", category: "Components", content: "<nav style='display:flex;justify-content:space-between;align-items:center;padding:20px 5%'><strong>Brand</strong><div style='display:flex;gap:20px'><a href='#'>Home</a><a href='#about'>About</a><a href='#contact'>Contact</a></div></nav>" });
    blocks.add("footer", { label: "Footer", category: "Components", content: "<footer style='padding:36px;text-align:center;background:#18181b;color:white'>© 2026 Your brand. All rights reserved.</footer>" });

    const savedProject = localStorage.getItem("redro-grapes-project-v1");
    if (savedProject) {
      try { editor.loadProjectData(JSON.parse(savedProject)); } catch { localStorage.removeItem("redro-grapes-project-v1"); }
    }
    let autosaveTimer: number | undefined;
    editor.on("update", () => {
      setSaved(false);
      window.clearTimeout(autosaveTimer);
      autosaveTimer = window.setTimeout(() => {
        localStorage.setItem("redro-grapes-project-v1", JSON.stringify(editor.getProjectData()));
        setSaved(true);
      }, 900);
    });
    editor.on("component:selected", () => setNotice("Element selected"));
    editor.on("component:deselected", () => setNotice("Ready to design"));
    editor.on("storage:store", () => setSaved(true));
    editor.on("load", () => {
      const blocksEl = editor.BlockManager.render();
      const layersEl = editor.Layers.render();
      const stylesEl = editor.StyleManager.render();
      const blocksHost = document.getElementById("redro-blocks");
      const layersHost = document.getElementById("redro-layers");
      const stylesHost = document.getElementById("redro-styles");
      if (blocksHost && blocksEl) blocksHost.replaceChildren(blocksEl);
      if (layersHost && layersEl) layersHost.replaceChildren(layersEl);
      if (stylesHost && stylesEl) stylesHost.replaceChildren(stylesEl);
    });
    const timer = window.setTimeout(() => {
      const blocksEl = editor.BlockManager.render();
      const layersEl = editor.Layers.render();
      const stylesEl = editor.StyleManager.render();
      document.getElementById("redro-blocks")?.replaceChildren(blocksEl);
      document.getElementById("redro-layers")?.replaceChildren(layersEl);
      document.getElementById("redro-styles")?.replaceChildren(stylesEl);
    }, 0);
    return () => { window.clearTimeout(timer); window.clearTimeout(autosaveTimer); editor.destroy(); editorRef.current = null; };
  }, []);

  const save = () => {
    const editor = editorRef.current;
    if (!editor) return;
    localStorage.setItem("redro-grapes-project-v1", JSON.stringify(editor.getProjectData()));
    setSaved(true);
    setNotice("Saved on this device");
  };

  const exportHtml = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${projectName}</title><style>${editor.getCss()}</style></head><body>${editor.getHtml()}</body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${projectName.trim().replace(/[^a-z0-9-_]+/gi, "-") || "redro-website"}.html`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("HTML exported");
  };

  const exportProject = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const blob = new Blob([JSON.stringify({ name: projectName, project: editor.getProjectData() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "redro-website-project.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importProject = async (file?: File) => {
    if (!file || !editorRef.current) return;
    try {
      const data = JSON.parse(await file.text());
      editorRef.current.loadProjectData(data.project ?? data);
      if (data.name) setProjectName(data.name);
      save();
      setNotice("Project imported");
    } catch {
      setNotice("Could not open this project file");
    }
  };

  const setViewport = (name: string) => {
    setDevice(name);
    editorRef.current?.setDevice(name);
  };

  return (
    <main className="grapes-app">
      <header className="grapes-topbar">
        <a className="grapes-brand" href="./"><span>R</span> REDRO <b>WEB DESIGNER</b></a>
        <input className="grapes-project-name" value={projectName} onChange={(event) => { setProjectName(event.target.value); setSaved(false); }} aria-label="Website name" />
        <div className="grapes-actions">
          <span className={saved ? "grapes-save saved" : "grapes-save"}>{saved ? "● Saved locally" : "● Unsaved changes"}</span>
          <button onClick={save}>Save</button>
          <button onClick={() => fileRef.current?.click()}>Open project</button>
          <button onClick={exportProject}>Backup</button>
          <button className="primary" onClick={exportHtml}>Export HTML</button>
          <button onClick={onOpenLegacy}>Legacy editor</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(event) => { void importProject(event.target.files?.[0]); event.target.value = ""; }} />
        </div>
      </header>
      <div className="grapes-workspace">
        <aside className="grapes-left">
          <div className="grapes-side-title">ADD ELEMENTS</div><div id="redro-blocks" className="grapes-panel-content" />
          <div className="grapes-side-title">LAYERS</div><div id="redro-layers" className="grapes-panel-content layers" />
        </aside>
        <section className="grapes-canvas-area">
          <div className="grapes-toolbar">
            <div className="grapes-device-switch">
              {["Desktop","Tablet","Mobile"].map((name) => <button key={name} className={device === name ? "active" : ""} onClick={() => setViewport(name)}>{name}</button>)}
            </div>
            <span>{notice}</span>
            <div className="grapes-history"><button onClick={() => editorRef.current?.UndoManager.undo()}>Undo</button><button onClick={() => editorRef.current?.UndoManager.redo()}>Redo</button></div>
          </div>
          <div className="grapes-editor-host" ref={hostRef} />
        </section>
        <aside className="grapes-right"><div className="grapes-side-title">DESIGN & STYLE</div><div id="redro-styles" className="grapes-panel-content" /></aside>
      </div>
    </main>
  );
}
