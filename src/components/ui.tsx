import Link from "next/link";
import type { ReactNode } from "react";
import type { Cell, FlowNode, Stat, TocItem } from "@/data/types";

/** 상단 바. active로 현재 메뉴를 강조한다. */
export function TopBar({ active, back = false }: { active?: "work" | "cases"; back?: boolean }) {
  return (
    <header className="topbar">
      <Link href="/" style={{ fontWeight: 500 }}>
        {back ? "← OK HYUNWOO" : "OK HYUNWOO"}
      </Link>
      <nav>
        <Link href="/#work" className={active === "work" ? "active" : undefined}>Work</Link>
        <Link href="/#cases" className={active === "cases" ? "active" : undefined}>Cases</Link>
        <a href="https://github.com/okji98" target="_blank" rel="noreferrer" className="accent">GitHub ↗</a>
      </nav>
    </header>
  );
}

/**
 * 문자열 안의 **굵게** 와 `코드` 표시를 실제 태그로 바꾼다.
 * 콘텐츠를 data 파일에 글로만 적어 두기 위한 작은 변환기.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**")) return <b key={i}>{part.slice(2, -2)}</b>;
        if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="prose">
      {items.map((t, i) => (
        <p key={i}><Rich text={t} /></p>
      ))}
    </div>
  );
}

/** 숫자 카드 줄. 첫 카드만 강조색. */
export function Stats({ items, cols = items.length }: { items: Stat[]; cols?: number }) {
  return (
    <div className="stats" style={{ ["--cols" as string]: cols }}>
      {items.map((s, i) => (
        <div key={s.label} className={i === 0 ? "stat primary" : "stat"}>
          <span className="label">{s.label}</span>
          <span className="value" style={s.small ? { fontSize: 32 } : undefined}>{s.value}</span>
        </div>
      ))}
    </div>
  );
}

/** 처리 흐름을 화살표로 이은 상자들. */
export function Flow({ nodes }: { nodes: FlowNode[] }) {
  return (
    <div className="flow">
      {nodes.map((n, i) => (
        <span key={n.title} style={{ display: "contents" }}>
          {i > 0 && <span className="arrow">→</span>}
          <div className={`node ${n.kind ?? ""}`}>
            {n.title}
            {n.sub && <small>{n.sub}</small>}
          </div>
        </span>
      ))}
    </div>
  );
}

/** 표. 첫 열은 굵게, hl 표시가 붙은 칸은 강조색. */
export function Table({ head, rows, columns }: { head: string[]; rows: Cell[][]; columns: string }) {
  return (
    <div className="table" style={{ gridTemplateColumns: columns }}>
      {head.map((h) => (
        <div key={h} className="th">{h}</div>
      ))}
      {rows.flatMap((row, r) =>
        row.map((cell, c) => {
          const text = typeof cell === "string" ? cell : cell.text;
          const cls = c === 0 ? "first" : typeof cell !== "string" && cell.hl ? "hl" : "";
          return <div key={`${r}-${c}`} className={cls}><Rich text={text} /></div>;
        }),
      )}
    </div>
  );
}

/**
 * 코드 블록. 줄 끝의 `// 주석`은 회색, [[ ]]로 감싼 부분은 파란색으로 칠한다.
 */
export function CodeBlock({ lines }: { lines: string[] }) {
  return (
    <pre className="codeblock">
      {lines.map((line, i) => (
        <span key={i}>
          {line.split(/(\[\[.*?\]\]|\/\/.*$)/).map((seg, j) => {
            if (seg.startsWith("[[")) return <span key={j} className="k">{seg.slice(2, -2)}</span>;
            if (seg.startsWith("//")) return <span key={j} className="c">{seg}</span>;
            return seg;
          })}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}

export function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section id={id}>
      <div className="section-head"><span>{label}</span></div>
      {children}
    </section>
  );
}

/** 상세 페이지 공통 틀: 왼쪽 고정 목차 + 오른쪽 본문. */
export function DetailLayout({
  active, eyebrow, name, toc, aside, children,
}: {
  active: "work" | "cases";
  eyebrow: string;
  name: string;
  toc: TocItem[];
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="container">
      <TopBar active={active} back />
      <div className="detail">
        <aside className="aside">
          <div className="eyebrow">{eyebrow}</div>
          <div className="name">{name}</div>
          <nav className="toc">
            {toc.map((t) => (
              <a key={t.id} href={`#${t.id}`}>{t.label}</a>
            ))}
          </nav>
          {aside}
        </aside>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
