import { useMemo, useRef, type KeyboardEvent } from "react";
import "./code-editor.css";

type CodeEditorProps = {
  path: string;
  language: "html" | "css" | "js";
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
};

export default function CodeEditor({ path, language, value, onChange, onSave }: CodeEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = useMemo(() => Math.max(1, value.split("\n").length), [value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSave();
      return;
    }
    if (event.key !== "Tab") return;
    event.preventDefault();
    const editor = event.currentTarget;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const next = value.slice(0, start) + "  " + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      editor.focus();
      editor.setSelectionRange(start + 2, start + 2);
    });
  };

  return <section className="redro-code-editor" aria-label={`Code editor for ${path}`}>
    <header className="redro-code-editor-toolbar">
      <span>{path}</span>
      <div><span className="redro-code-language">{language.toUpperCase()}</span><span>{lineCount} lines</span><button type="button" onClick={onSave}>Save file</button></div>
    </header>
    <div className="redro-code-editor-surface">
      <div ref={gutterRef} className="redro-code-gutter" aria-hidden="true">{Array.from({ length: lineCount }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
      <textarea ref={editorRef} className="project-code-editor" spellCheck={false} autoCapitalize="off" autoCorrect="off" value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={handleKeyDown} onScroll={(event) => { if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop; }} aria-label={`Edit ${path}`} />
    </div>
    <footer className="redro-code-editor-footer">Tab inserts indentation · Ctrl/⌘ + S saves this file</footer>
  </section>;
}
