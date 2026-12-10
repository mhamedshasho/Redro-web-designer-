import { useMemo, useState } from "react";
import "./animation-studio.css";

type Preset = "fade-up" | "fade-in" | "slide-left" | "pop" | "pulse" | "float";

const presets: { id: Preset; label: string; description: string; from: string; to: string }[] = [
  { id: "fade-up", label: "Fade Up", description: "ظهور تدريجي مع حركة للأعلى", from: "opacity: 0; transform: translateY(24px);", to: "opacity: 1; transform: translateY(0);" },
  { id: "fade-in", label: "Fade In", description: "ظهور تدريجي ناعم", from: "opacity: 0;", to: "opacity: 1;" },
  { id: "slide-left", label: "Slide Left", description: "دخول العنصر من اليمين", from: "opacity: 0; transform: translateX(32px);", to: "opacity: 1; transform: translateX(0);" },
  { id: "pop", label: "Pop", description: "ظهور بحركة تكبير خفيفة", from: "opacity: 0; transform: scale(.88);", to: "opacity: 1; transform: scale(1);" },
  { id: "pulse", label: "Pulse", description: "نبض خفيف ومتكرر", from: "transform: scale(1);", to: "transform: scale(1.045);" },
  { id: "float", label: "Float", description: "حركة عائمة مستمرة", from: "transform: translateY(0);", to: "transform: translateY(-10px);" },
];

const snippets = [
  { title: "Hover Lift", description: "رفع البطاقة عند مرور المؤشر", code: ".redro-hover-lift { transition: transform .25s ease, box-shadow .25s ease; }\n.redro-hover-lift:hover { transform: translateY(-6px); box-shadow: 0 14px 32px #0002; }" },
  { title: "Button Press", description: "تفاعل ضغط الزر", code: ".redro-button { transition: transform .15s ease, filter .15s ease; }\n.redro-button:hover { filter: brightness(1.08); }\n.redro-button:active { transform: scale(.97); }" },
  { title: "Soft Glow", description: "توهج ناعم حول العنصر", code: ".redro-soft-glow { transition: box-shadow .25s ease; }\n.redro-soft-glow:hover { box-shadow: 0 0 0 4px #ef334033, 0 0 28px #ef334055; }" },
  { title: "Gradient Text", description: "نص بتدرج لوني", code: ".redro-gradient-text { color: transparent; background: linear-gradient(90deg, #ef3340, #ff9b75); background-clip: text; -webkit-background-clip: text; }" },
];

export default function AnimationStudio({ onInsert }: { onInsert: (css: string) => void }) {
  const [preset, setPreset] = useState<Preset>("fade-up");
  const [duration, setDuration] = useState("700");
  const [delay, setDelay] = useState("0");
  const [easing, setEasing] = useState("cubic-bezier(.2,.75,.25,1)");
  const [iteration, setIteration] = useState("1");
  const [copied, setCopied] = useState(false);
  const selected = presets.find((item) => item.id === preset)!;
  const animationName = `redro-${preset.replace(/-/g, "")}`;
  const code = useMemo(() => `@keyframes ${animationName} {
  from {
    ${selected.from}
  }
  to {
    ${selected.to}
  }
}

.redro-animate-${preset} {
  animation: ${animationName} ${Math.max(100, Number(duration) || 700)}ms ${easing} ${Math.max(0, Number(delay) || 0)}ms ${iteration};
  animation-fill-mode: both;
  will-change: transform, opacity;
}

@media (prefers-reduced-motion: reduce) {
  .redro-animate-${preset} { animation-duration: 0.01ms; animation-iteration-count: 1; }
}`, [animationName, selected, preset, duration, delay, easing, iteration]);

  const copyCode = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.alert("تعذر النسخ تلقائياً. حدد الكود وانسخه يدوياً.");
    }
  };

  return <div className="animation-studio">
    <div className="animation-studio-main">
      <div className="animation-studio-heading">
        <div><strong>ANIMATION STUDIO</strong><span>أنشئ الحركة وشاهد الكود الناتج مباشرة</span></div>
        <span className="animation-live-badge">LIVE PREVIEW</span>
      </div>
      <div className="animation-preview">
        <style>{`@keyframes ${animationName} { from { ${selected.from} } to { ${selected.to} } } .animation-preview-object { animation: ${animationName} ${Math.max(100, Number(duration) || 700)}ms ${easing} ${Math.max(0, Number(delay) || 0)}ms ${iteration}; animation-fill-mode: both; }`}</style>
        <div className="animation-preview-object" key={`${preset}-${duration}-${delay}-${iteration}`}>
          <span>REDRO</span><small>{selected.label}</small>
        </div>
      </div>
      <div className="animation-controls">
        <label>Animation preset<select value={preset} onChange={(event) => setPreset(event.target.value as Preset)}>{presets.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label>Duration (ms)<input type="number" min="100" max="10000" step="50" value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
        <label>Delay (ms)<input type="number" min="0" max="10000" step="50" value={delay} onChange={(event) => setDelay(event.target.value)} /></label>
        <label>Easing<select value={easing} onChange={(event) => setEasing(event.target.value)}><option value="ease">Ease</option><option value="ease-in">Ease In</option><option value="ease-out">Ease Out</option><option value="ease-in-out">Ease In Out</option><option value="linear">Linear</option><option value="cubic-bezier(.2,.75,.25,1)">Smooth</option></select></label>
        <label>Repeat<select value={iteration} onChange={(event) => setIteration(event.target.value)}><option value="1">Once</option><option value="2">Twice</option><option value="3">3 times</option><option value="infinite">Infinite</option></select></label>
      </div>
      <section className="animation-code-section">
        <div className="animation-code-heading"><strong>GENERATED CSS</strong><div><button type="button" onClick={() => void copyCode(code)}>{copied ? "Copied" : "Copy code"}</button><button type="button" className="animation-insert-button" onClick={() => onInsert(code)}>Insert into project CSS</button></div></div>
        <pre className="animation-code-block"><code>{code}</code></pre>
        <p>أضف الصنف <code>redro-animate-{preset}</code> إلى العنصر الذي تريد تحريكه.</p>
      </section>
    </div>
    <aside className="animation-snippets">
      <strong>READY CODE SNIPPETS</strong>
      <p>قطع CSS جاهزة يمكنك نسخها أو إضافتها مباشرة إلى المشروع.</p>
      {snippets.map((snippet) => <article key={snippet.title}><div><b>{snippet.title}</b><span>{snippet.description}</span></div><pre><code>{snippet.code}</code></pre><div className="animation-snippet-actions"><button type="button" onClick={() => void copyCode(snippet.code)}>Copy</button><button type="button" onClick={() => onInsert(snippet.code)}>Add to CSS</button></div></article>)}
    </aside>
  </div>;
}
