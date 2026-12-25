// 자체 C 코드 에디터: 줄 번호, 문법 강조, 탭 들여쓰기, 자동 들여쓰기.
// 투명 textarea 아래에 강조된 pre를 겹쳐 표시한다.

import { useMemo, useRef, type KeyboardEvent, type ReactNode } from "react";

const KEYWORDS = new Set([
  "if", "else", "for", "while", "do", "return", "break", "continue", "switch",
  "case", "default", "sizeof", "struct", "typedef", "enum", "static", "const",
  "void", "goto",
]);
const TYPES = new Set([
  "int", "char", "double", "float", "long", "short", "unsigned", "signed",
  "size_t", "FILE", "bool",
]);

function highlight(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(#[^\n]*)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) nodes.push(code.slice(last, m.index));
    const [full, com, str, chr, pre, num, word] = m;
    let cls = "";
    if (com) cls = "tok-com";
    else if (str || chr) cls = "tok-str";
    else if (pre) cls = "tok-pre";
    else if (num) cls = "tok-num";
    else if (word) {
      if (KEYWORDS.has(word)) cls = "tok-kw";
      else if (TYPES.has(word)) cls = "tok-type";
      else if (code[re.lastIndex] === "(") cls = "tok-fn";
    }
    nodes.push(
      cls ? (
        <span key={key++} className={cls}>
          {full}
        </span>
      ) : (
        full
      ),
    );
    last = re.lastIndex;
  }
  if (last < code.length) nodes.push(code.slice(last));
  return nodes;
}

export function CodeEditor({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const highlighted = useMemo(() => highlight(value), [value]);

  const syncScroll = () => {
    const ta = taRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  const insertAtCursor = (text: string, cursorOffset: number) => {
    const ta = taRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = start + cursorOffset;
      syncScroll();
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      insertAtCursor("    ", 4);
    } else if (e.key === "Enter") {
      const ta = taRef.current;
      if (!ta) return;
      const before = value.slice(0, ta.selectionStart);
      const lineStart = before.lastIndexOf("\n") + 1;
      const indent = before.slice(lineStart).match(/^[ \t]*/)?.[0] ?? "";
      const extra = before.trimEnd().endsWith("{") ? "    " : "";
      e.preventDefault();
      insertAtCursor("\n" + indent + extra, 1 + indent.length + extra.length);
    }
  };

  const shared =
    "font-mono text-[13px] leading-5 whitespace-pre [tab-size:4]";
  return (
    <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl bg-[var(--code-bg)]">
      <div
        ref={gutterRef}
        aria-hidden="true"
        className={`${shared} select-none overflow-hidden py-3 pl-3 pr-2 text-right text-[#5f7a85]`}
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        <pre
          ref={preRef}
          aria-hidden="true"
          className={`${shared} pointer-events-none absolute inset-0 overflow-hidden py-3 pr-3 text-[var(--code-text)]`}
        >
          {highlighted}
          {"\n"}
        </pre>
        <textarea
          ref={taRef}
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className={`${shared} absolute inset-0 h-full w-full resize-none overflow-auto bg-transparent py-3 pr-3 text-transparent caret-[#ffd479] outline-none selection:bg-[#2dd4bf55]`}
        />
      </div>
    </div>
  );
}
