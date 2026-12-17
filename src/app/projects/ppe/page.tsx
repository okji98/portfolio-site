import type { Metadata } from "next";
import { DetailLayout, Paragraphs, Section, Stats, Table } from "@/components/ui";

export const metadata: Metadata = { title: "보호구 관리 시스템 · 옥현우" };

const roles = [
  { title: "선정 기준 데이터", desc: "위험 단계·작업 분류·재해형태·보호 부위 테이블과 API, 관리자 화면" },
  { title: "보호구 추천", desc: "선정 조건, 추천 계산, 추천 이력과 근거 법령 표시" },
  { title: "위험성평가", desc: "평가 입력부터 개선 계획·결과, 서명, 엑셀 내보내기까지" },
  { title: "업체 양식 업로드", desc: "고객이 쓰던 엑셀을 그대로 올리면 표를 찾아 읽고, 애매한 값만 물어봄" },
];

export default function PpePage() {
  return (
    <DetailLayout
      active="work"
      eyebrow="PROJECT 02"
      name="보호구 관리 시스템"
      toc={[
        { id: "overview", label: "개요" },
        { id: "role", label: "맡은 일" },
        { id: "decisions", label: "설계 결정" },
        { id: "collab", label: "협업 방식" },
        { id: "learned", label: "배운 것" },
      ]}
      aside={
        <dl className="meta">
          <dt>기간</dt><dd>2026.10 — 12</dd>
          <dt>인원</dt><dd>2인 협업</dd>
          <dt>역할</dt><dd>보호구 선정 기능 전담</dd>
          <dt>스택</dt><dd>FastAPI · SQLAlchemy · Alembic · PostgreSQL · Next.js · TypeScript</dd>
          <dt>코드</dt><dd>고객사 프로젝트라 비공개</dd>
        </dl>
      }
    >
      <section id="overview">
        <h1>위험성평가 결과에서<br />필요한 보호구까지 한 번에.</h1>
        <Paragraphs
          items={[
            "공공기관의 연구실 안전 관리 시스템에서, 위험성평가 결과를 바탕으로 필요한 보호구를 추천하는 **선정 기능**을 맡았습니다. 주력은 Java지만, 이미 운영 중인 서비스의 스택과 관례를 그대로 따라 **Python(FastAPI)**으로 개발했고, 다른 개발자 1명과 PR 기반으로 함께 만들었습니다.",
          ]}
        />
        <div style={{ marginTop: 32 }}>
          <Stats
            cols={3}
            items={[
              { label: "실제 고객 원본 업로드", value: "502줄", small: true },
              { label: "위험 단계 체계", value: "3·4·5단계", small: true },
              { label: "협업", value: "PR 상호 리뷰", small: true },
            ]}
          />
        </div>
      </section>

      <Section id="role" label="맡은 일">
        <div className="roles">
          {roles.map((r) => (
            <div key={r.title}><b>{r.title}</b><p>{r.desc}</p></div>
          ))}
        </div>
      </Section>

      <Section id="decisions" label="설계 결정">
        <Table
          head={["고민", "선택", "이유"]}
          columns="200px minmax(0, 0.8fr) minmax(0, 1.6fr)"
          rows={[
            ["언어가 다른 서비스 인수", "조건부 수용", "코드를 읽어보니 병목은 언어가 아니라 기준 데이터와 환경 파일. 처음의 과한 일정 추정도 근거를 보고 정정"],
            ["기존 서비스와의 관계", "별도 탭 + 기능 브랜치", "운영 중인 기존 흐름을 건드리지 않기 위해"],
            ["점수와 보호구 등급 연결", "위험 단계 ↔ 등급 1:1", "단계가 정해지면 등급이 정해져 과잉·부족 판단 자체가 사라짐"],
            ["위험 단계 체계", "3·4·5단계 중 선택", "지침 해설서에 \"사업장 특성에 따라 3~5단계\"로 되어 있음"],
            ["단계별 점수 구간", "기본값 + 관리자 수정", "공식 자료에서 확인하지 못한 기준은 하드코딩하지 않음"],
            ["\"모름\" 입력", "가장 높은 단계로 처리", "모를 때 약한 보호구가 추천되는 쪽이 더 위험. 화면 3곳에 안내"],
          ]}
        />
      </Section>

      <Section id="collab" label="협업 방식">
        <Paragraphs
          items={[
            "기능을 작은 PR로 나눠 올리고, 상대의 PR을 매일 리뷰했습니다. 공통 영역을 바꿀 때는 먼저 허락을 받고, 같은 날 겹친 DB 마이그레이션 번호는 정한 규칙대로 맞췄습니다. 스테이징에서 **실제 고객 원본 파일(4개 연도 시트, 502줄)**을 끝까지 올려 보며 막히는 곳을 고쳤습니다.",
          ]}
        />
      </Section>

      <Section id="learned" label="배운 것">
        <Paragraphs
          items={[
            "**\"할 수 있다/없다\"보다 \"무엇이 있어야 할 수 있다\"**로 답하는 게 낫다는 것, 그리고 설계에서 선택지를 줄이는 것이 곧 사용자의 일을 줄이는 것이라는 걸 배웠습니다.",
          ]}
        />
      </Section>
    </DetailLayout>
  );
}
