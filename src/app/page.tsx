import Link from "next/link";
import { Stats, TopBar } from "@/components/ui";
import { cases } from "@/data/cases";

const stack = ["Java 17", "Spring Boot 3", "JPA", "Security", "PostgreSQL", "AWS ECS", "Docker", "Next.js"];
const pipeline = ["ALB", "ECS · Spring Boot", "RDS PostgreSQL", "S3", "Toss Payments"];

export default function Home() {
  return (
    <div className="container">
      <TopBar />

      <section className="hero">
        <div>
          <div className="kicker">Java Backend Developer</div>
          <h1>결제가 돌아가는<br />서비스를 혼자<br />만들고 운영합니다.</h1>
        </div>
        <p>
          산업안전보건 SaaS를 첫 커밋부터 운영까지. 기능을 만드는 것보다{" "}
          <b>정말 맞게 동작하는지 증명하는 일</b>에 더 많은 시간을 씁니다.
        </p>
      </section>

      <div style={{ marginTop: 88 }}>
        <Stats
          cols={4}
          items={[
            { label: "청구 전 장애 발견", value: "D-16" },
            { label: "권한 검사 전수 점검", value: "726" },
            { label: "결제 영역 테스트", value: "32" },
            { label: "법령 데이터 정확도", value: "23→100%", small: true },
          ]}
        />
      </div>

      <section id="work" className="section">
        <div className="section-head"><span>(01) Work</span><span>2</span></div>
        <div className="work">
          <Link href="/projects/safety112" className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="mono" style={{ fontSize: 13, color: "#4b5563" }}>01 · 2025—</span>
              <span className="badge">운영 중</span>
            </div>
            <h3>SAFETY112</h3>
            <p style={{ maxWidth: 560 }}>
              산업안전보건 관리 SaaS. 1인 개발로 백엔드·프론트·AWS·운영을 맡았습니다. 토스페이먼츠
              정기결제, 사업장 단위 멀티테넌트, 고객사 폐쇄망 설치판.
            </p>
            <div className="pipeline">
              {pipeline.map((n, i) => (
                <span key={n} style={{ display: "contents" }}>
                  {i > 0 && <span className="arrow">{i < 3 ? "→" : "+"}</span>}
                  <span className={i === 1 ? "node key" : "node"}>{n}</span>
                </span>
              ))}
            </div>
            <span className="more">프로젝트 자세히 보기 →</span>
          </Link>

          <div className="work-side">
            <Link href="/projects/ppe" className="card">
              <span className="mono" style={{ fontSize: 13, color: "#4b5563" }}>02 · 2026</span>
              <h4>보호구 관리 시스템</h4>
              <p style={{ fontSize: 15 }}>공공기관 프로젝트 · 2인 협업<br />위험성평가 기반 보호구 추천 담당</p>
              <span className="mono" style={{ fontSize: 12, color: "#4b5563" }}>FastAPI · Next.js · TypeScript</span>
            </Link>
            <div className="card">
              <span className="mono" style={{ fontSize: 13, color: "#4b5563" }}>Stack</span>
              <div className="chips">
                {stack.map((s) => <span key={s} className="chip">{s}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="cases" className="section">
        <div className="section-head"><span>(02) Cases</span><span>문제를 찾고 막은 기록</span></div>
        {cases.map((c) => (
          <Link key={c.slug} href={`/cases/${c.slug}`} className="case-row">
            <span className="no">{c.no}</span>
            <span className="title">{c.title}</span>
            <span className="sub">{c.summary}</span>
            <span className="tag">{c.tag}</span>
          </Link>
        ))}
      </section>

      <footer className="footer">
        <h2>함께 일할 팀을 찾고 있습니다.</h2>
        <div className="links">
          <a href="https://github.com/okji98" target="_blank" rel="noreferrer">github.com/okji98</a>
          <a href="mailto:dnflsmstltk10@gmail.com" className="accent">dnflsmstltk10@gmail.com</a>
        </div>
      </footer>
    </div>
  );
}
