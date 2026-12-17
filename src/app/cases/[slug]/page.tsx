import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CodeBlock, DetailLayout, Flow, Paragraphs, Section, Stats, Table } from "@/components/ui";
import { cases, getCase, nextCase } from "@/data/cases";
import type { Block } from "@/data/types";

// 빌드할 때 사례 4개를 정적 페이지로 미리 만든다
export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  return { title: c ? `${c.title} · 옥현우` : "옥현우" };
}

function renderBlock(block: Block, i: number) {
  switch (block.type) {
    case "p":
      return <Paragraphs key={i} items={block.items} />;
    case "flow":
      return <Flow key={i} nodes={block.nodes} />;
    case "table":
      return <Table key={i} head={block.head} rows={block.rows} columns={block.columns} />;
    case "code":
      return <CodeBlock key={i} lines={block.lines} />;
  }
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();
  const next = nextCase(slug);

  return (
    <DetailLayout
      active="cases"
      eyebrow={c.eyebrow}
      name={c.title}
      toc={c.sections.map((s) => ({ id: s.id, label: s.label }))}
      aside={
        <Link href={`/cases/${next.slug}`} className="next">
          다음 사례 →<br /><span>{next.title}</span>
        </Link>
      }
    >
      <section>
        <h1 style={{ whiteSpace: "pre-line" }}>{c.headline}</h1>
        <div style={{ marginTop: 32 }}>
          <Stats items={c.stats} cols={3} />
        </div>
      </section>
      {c.sections.map((s) => (
        <Section key={s.id} id={s.id} label={s.label}>
          {s.blocks.map(renderBlock)}
        </Section>
      ))}
    </DetailLayout>
  );
}
