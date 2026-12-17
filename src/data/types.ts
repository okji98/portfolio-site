export interface Stat {
  label: string;
  value: string;
  small?: boolean;
}

export interface FlowNode {
  title: string;
  sub?: string;
  kind?: "key" | "bad";
}

/** 표의 한 칸. 강조가 필요하면 { text, hl: true } */
export type Cell = string | { text: string; hl?: boolean };

export interface TocItem {
  id: string;
  label: string;
}

/** 사례 본문 블록: 문단 / 흐름도 / 표 / 코드 */
export type Block =
  | { type: "p"; items: string[] }
  | { type: "flow"; nodes: FlowNode[] }
  | { type: "table"; head: string[]; rows: Cell[][]; columns: string }
  | { type: "code"; lines: string[] };

export interface CaseSection {
  id: string;
  label: string;
  blocks: Block[];
}

export interface CaseStudy {
  slug: string;
  no: string;
  tag: string;
  eyebrow: string;
  title: string;
  summary: string;
  headline: string;
  stats: Stat[];
  sections: CaseSection[];
}
