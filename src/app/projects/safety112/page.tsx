import Link from "next/link";
import type { Metadata } from "next";
import { DetailLayout, Paragraphs, Section, Stats, Table } from "@/components/ui";
import { cases } from "@/data/cases";

export const metadata: Metadata = { title: "SAFETY112 · 옥현우" };

const roles = [
  { title: "결제·구독", desc: "토스페이먼츠 빌링키 정기결제, 멱등키, 웹훅 재검증, 결제 실패 재시도" },
  { title: "인증·권한", desc: "JWT + OAuth2 소셜 로그인, AOP로 사업장 단위 접근 검사" },
  { title: "인프라·운영", desc: "ECS Fargate 배포, RDS·S3, 로컬/운영 프로필 분리" },
  { title: "프론트엔드", desc: "Next.js App Router, Zustand, axios 인터셉터로 토큰 갱신" },
];

export default function Safety112Page() {
  return (
    <DetailLayout
      active="work"
      eyebrow="PROJECT 01"
      name="SAFETY112"
      toc={[
        { id: "overview", label: "개요" },
        { id: "role", label: "역할과 범위" },
        { id: "architecture", label: "아키텍처" },
        { id: "decisions", label: "설계 결정" },
        { id: "cases", label: "문제 해결 사례" },
      ]}
      aside={
        <dl className="meta">
          <dt>기간</dt><dd>2025 — 운영 중</dd>
          <dt>인원</dt><dd>1인 개발</dd>
          <dt>링크</dt>
          <dd><a href="https://www.safety112.com" target="_blank" rel="noreferrer" className="accent">safety112.com ↗</a></dd>
          <dt>코드</dt>
          <dd>회사 자산이라 비공개<br /><span style={{ color: "var(--muted)" }}>핵심만 일반화해 수록</span></dd>
        </dl>
      }
    >
      <section id="overview">
        <h1>안전관리자의 서류 업무를<br />하나의 SaaS로 모았습니다.</h1>
        <Paragraphs
          items={[
            "근로자, 건강검진, 작업환경, 장비, 안전보건인력 선임까지 엑셀과 종이로 흩어져 있던 일을 사업장 단위로 관리합니다. 구독 결제로 운영되고, 고객사 요청에 따라 폐쇄망 설치판도 따로 제공합니다.",
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Stats
            cols={3}
            items={[
              { label: "배포 환경", value: "AWS · 폐쇄망", small: true },
              { label: "권한 검사 전수 점검", value: "726" },
              { label: "결제 영역 테스트", value: "32" },
            ]}
          />
        </div>
      </section>

      <Section id="role" label="역할과 범위">
        <div className="roles">
          {roles.map((r) => (
            <div key={r.title}><b>{r.title}</b><p>{r.desc}</p></div>
          ))}
        </div>
      </Section>

      <Section id="architecture" label="아키텍처">
        <div className="figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/architecture.png" alt="SAFETY112 AWS 운영 아키텍처" width={2520} height={1440} />
        </div>
        <p className="caption">
          NAT 게이트웨이 없이 ECS 태스크에 퍼블릭 IP를 붙여 외부 API를 호출하고, 인바운드는 ALB 보안그룹에서
          오는 8080만 허용합니다. 1인 운영 비용을 고려한 선택입니다.
        </p>
      </Section>

      <Section id="decisions" label="설계 결정">
        <Table
          head={["결정", "선택", "이유"]}
          columns="200px minmax(0, 1fr) minmax(0, 1fr)"
          rows={[
            ["구독 단위", "사업장 단위", "한 사람이 여러 사업장을 관리하는 실제 업무 구조"],
            ["권한 검사", "AOP 어노테이션", "컨트롤러마다 빠뜨리는 실수를 구조로 차단"],
            ["외부 통신", "NAT 없이 퍼블릭 IP", "1인 운영 비용, 보안그룹으로 인바운드 제한"],
          ]}
        />
      </Section>

      <Section id="cases" label="문제 해결 사례">
        {cases.map((c) => (
          <Link key={c.slug} href={`/cases/${c.slug}`} className="case-row">
            <span className="no">{c.no}</span>
            <span className="title" style={{ fontSize: 22 }}>{c.title}</span>
            <span className="sub">{c.summary}</span>
            <span className="tag">{c.tag}</span>
          </Link>
        ))}
      </Section>
    </DetailLayout>
  );
}
