import type { CaseStudy } from "./types";

/**
 * 문제 해결 사례 4개.
 * 회사 코드라 실제 코드는 일반화해서 싣는다. 숫자는 개발 기록 기준.
 */
export const cases: CaseStudy[] = [
  {
    slug: "billing-lazy-loading",
    no: "01",
    tag: "JPA",
    eyebrow: "CASE 01 · JPA",
    title: "정기결제 장애를 청구 16일 전에 찾다",
    summary: "매출이 조용히 사라질 경로 · fetch join",
    headline: "로컬에서는 깨끗했는데,\n통합 테스트에서만 터졌습니다.",
    stats: [
      { label: "발견 시점", value: "청구 D-16" },
      { label: "첫 정기 청구", value: "정상 처리" },
      { label: "수정 범위", value: "쿼리 2개" },
    ],
    sections: [
      {
        id: "situation",
        label: "상황",
        blocks: [
          {
            type: "p",
            items: [
              "결제 영역 테스트 32개를 쓰던 중, 정기결제 통합 테스트 3개가 모두 `LazyInitializationException`으로 실패했습니다. 로컬 스케줄러 테스트가 깨끗했던 건, 테스트 데이터가 오래 연체돼 연체 차단 로직에서 먼저 걸러져 이 코드까지 오지도 않았기 때문이었습니다. 운영에서도 그때까지 청구 대상이 없어 이 경로가 한 번도 실행된 적이 없었습니다.",
              "그대로 두었다면 16일 뒤 첫 고객사의 정기 청구일에 청구가 실패하고, 7일 뒤에는 연체 차단에 걸려 **구독은 활성인 채로 매출만 조용히 사라졌을** 상황이었습니다. 실패 기록 전에 예외가 나서 결제 실패 안내 메일도 나가지 않았을 겁니다.",
            ],
          },
        ],
      },
      {
        id: "cause",
        label: "원인",
        blocks: [
          {
            type: "flow",
            nodes: [
              { title: "@Scheduled", sub: "트랜잭션 없음" },
              { title: "findDueForBilling()", sub: "조회 후 세션 종료" },
              { title: "workspace.getCompany()", sub: "닫힌 세션의 프록시" },
              { title: "예외 발생", kind: "bad" },
            ],
          },
        ],
      },
      {
        id: "options",
        label: "대안 비교",
        blocks: [
          {
            type: "table",
            head: ["대안", "검토", "결정"],
            columns: "220px minmax(0, 1fr) 80px",
            rows: [
              ["스케줄러에 @Transactional", "구독마다 독립 트랜잭션으로 처리하는 구조라, 묶으면 한 건 실패가 다른 건에 번짐", "기각"],
              ["fetch join", "결제에 필요한 사업장·회사·요금제를 함께 조회. 조회 조건은 그대로 두고 쿼리만 수정", { text: "채택", hl: true }],
            ],
          },
        ],
      },
      {
        id: "fix",
        label: "해결",
        blocks: [
          {
            type: "code",
            lines: [
              "// 이해를 돕기 위해 실제 코드를 일반화했습니다",
              '@Query("SELECT s FROM Subscription s " +',
              '       "[[JOIN FETCH s.workspace w]] " +',
              '       "[[LEFT JOIN FETCH w.company]] " +   // 개인 사업장은 회사가 없어 LEFT',
              '       "[[JOIN FETCH s.plan]] " +',
              "       \"WHERE s.status = 'ACTIVE' AND s.nextPaymentAt <= :now\")",
              'List<Subscription> findDueForBilling(@Param("now") LocalDateTime now);',
            ],
          },
          {
            type: "p",
            items: ["수정 후 정기결제 통합 테스트 3개가 모두 통과했고, 16일 뒤 첫 고객사의 정기 청구가 **예정대로 정상 처리**됐습니다."],
          },
        ],
      },
      {
        id: "learned",
        label: "배운 것",
        blocks: [
          {
            type: "p",
            items: ["같은 코드라도 **어디서 호출되느냐에 따라 영속성 컨텍스트 범위가 다릅니다.** 이후로 결제처럼 사람이 아닌 스케줄러가 실행하는 경로는 반드시 그 경로 그대로 통합 테스트를 작성합니다."],
          },
        ],
      },
    ],
  },
  {
    slug: "payment-record-rollback",
    no: "02",
    tag: "Tx",
    eyebrow: "CASE 02 · TRANSACTION",
    title: "카드는 승인됐는데 기록이 사라지는 경로",
    summary: "REQUIRES_NEW · 멱등키 · 웹훅 재검증",
    headline: "카드는 승인됐는데,\n우리 DB에는 아무 흔적이 없는 경로",
    stats: [
      { label: "결제 도메인 점검", value: "위험 경로 4건" },
      { label: "롤백 테스트", value: "5개" },
      { label: "첫 정기 청구 후 재청구", value: "0건" },
    ],
    sections: [
      {
        id: "situation",
        label: "상황",
        blocks: [
          {
            type: "p",
            items: [
              "구독 장애를 대응하고 나서 결제 도메인 전체를 다시 점검했습니다. 웹훅 밖에서 **돈이 잘못 움직일 수 있는 경로 4건**을 찾았고, 그중 가장 위험한 것은 기록이 아예 남지 않는 경로였습니다.",
              "결제는 **기록 저장 → 토스 카드 청구 → 구독 활성화**가 하나의 트랜잭션이었습니다. 청구가 성공한 뒤 응답 타임아웃이 나거나 구독 활성화에서 예외가 나면, 롤백되면서 결제 기록까지 사라집니다. 카드에서는 이미 돈이 빠져나갔는데, 고객이 명세서를 보고 문의할 때까지 아무도 모르는 상태였습니다. 같이 사라진 멱등키 때문에 다음 날 같은 건을 다시 청구할 위험도 있었습니다.",
            ],
          },
        ],
      },
      {
        id: "cause",
        label: "원인",
        blocks: [
          {
            type: "flow",
            nodes: [
              { title: "① 결제 기록 저장", sub: "같은 트랜잭션" },
              { title: "② 토스 카드 청구", sub: "되돌릴 수 없음", kind: "key" },
              { title: "③ 구독 활성화", sub: "예외 · 타임아웃" },
              { title: "롤백 → ① 소멸", sub: "카드는 이미 출금", kind: "bad" },
            ],
          },
          {
            type: "p",
            items: ["트랜잭션의 \"전부 아니면 전무\" 규칙은 보통 안전장치지만, **롤백으로 되돌릴 수 있는 건 우리 DB뿐**입니다. 외부 결제 시스템과의 경계에서는 이 규칙이 오히려 기록을 지웁니다."],
          },
        ],
      },
      {
        id: "fix",
        label: "해결",
        blocks: [
          {
            type: "p",
            items: ["결제 기록만 `REQUIRES_NEW`로 분리해, 호출한 쪽이 롤백돼도 기록은 즉시 커밋되게 했습니다. 같은 클래스 안의 메서드로 두면 스프링 프록시를 거치지 않아 이 설정이 **에러 없이 조용히 무시**되기 때문에, 반드시 별도 빈으로 뺐습니다."],
          },
          {
            type: "code",
            lines: [
              "// 이해를 돕기 위해 실제 코드를 일반화했습니다",
              "@Service",
              "public class PaymentRecorder {",
              "",
              "    [[@Transactional(propagation = Propagation.REQUIRES_NEW)]]",
              "    public Long createPending(PaymentRequest req) { ... }   // 청구 전에 먼저 커밋",
              "",
              "    [[@Transactional(propagation = Propagation.REQUIRES_NEW)]]",
              "    public void markUnknown(Long paymentId, String reason) { ... }  // 타임아웃 = 실패가 아님",
              "}",
            ],
          },
          {
            type: "table",
            head: ["상태", "뜻", "왜 이렇게 나눴나"],
            columns: "160px minmax(0, 1fr) minmax(0, 1.4fr)",
            rows: [
              ["DONE", "토스 승인 확인", "웹훅이 이 기록을 찾아 구독까지 복구"],
              ["FAILED", "토스가 명확히 거절", "카드 한도·유효기간 등, 재시도 대상"],
              ["IN_PROGRESS", { text: "결과 불명", hl: true }, "실제로 청구됐을 수 있음. 실패로 적으면 재시도가 곧 이중 청구"],
            ],
          },
        ],
      },
      {
        id: "verify",
        label: "검증",
        blocks: [
          {
            type: "p",
            items: [
              "롤백 상황을 일부러 만들어 기록이 살아남는지 테스트 5개로 확인했습니다. 그중 하나는 **대조군**입니다. `REQUIRES_NEW`를 빼면 기록이 함께 사라지는 것을 보여서, 나머지 테스트가 우연히 통과한 게 아님을 증명합니다. 클래스가 실제로 트랜잭션 프록시로 감싸져 있는지도 테스트로 고정했습니다.",
              "배포 뒤 첫 정기 청구 다음 날, 같은 건이 **다시 청구되지 않은 것**을 운영에서 확인했습니다.",
            ],
          },
        ],
      },
      {
        id: "learned",
        label: "배운 것",
        blocks: [
          {
            type: "p",
            items: ["결과를 모를 때 \"실패\"라고 단정하는 것도 버그입니다. 돈을 움직이는 코드에서는 **성공·실패·모름을 구분해서 기록하는 것**이 복구의 출발점이었습니다."],
          },
        ],
      },
    ],
  },
  {
    slug: "workplace-access",
    no: "03",
    tag: "AOP",
    eyebrow: "CASE 03 · AOP · SECURITY",
    title: "권한 누락 6곳을 0건으로",
    summary: "권한 검사 726곳 전수 점검 · AOP",
    headline: "에러 제보를 추적하다가,\n남의 사업장을 고칠 수 있는 구멍을 찾았습니다.",
    stats: [
      { label: "권한 누락", value: "6곳 → 0건" },
      { label: "권한 검사 전수 점검", value: "726곳" },
      { label: "수정 범위", value: "6줄 추가" },
    ],
    sections: [
      {
        id: "situation",
        label: "상황",
        blocks: [
          {
            type: "p",
            items: [
              "\"어떤 메뉴에서 에러가 났다\"는 제보가 전달됐는데, 목격자에게 되물을 수 없었습니다. 그래서 CloudWatch 로그 1주일치를 전수 조사했고, 제보된 에러는 **백엔드 500이 아니라는 결론**을 냈습니다. 같은 조사를 반복하지 않도록 판정 근거를 문서로 남겼습니다.",
              "그 과정에서 사업장 권한 방어 체계를 함께 점검했고, 권한 검사가 빠진 API **6곳**을 찾았습니다. 로그인만 하면 URL의 사업장 번호를 바꿔 **다른 회사의 법규준수 평가를 수정하거나 완료 처리**할 수 있는 상태였습니다.",
            ],
          },
        ],
      },
      {
        id: "cause",
        label: "원인",
        blocks: [
          {
            type: "flow",
            nodes: [
              { title: "로그인한 사용자", sub: "다른 회사 소속" },
              { title: "PUT /workplaces/{id}/...", sub: "URL 숫자만 변경" },
              { title: "@WorkplaceAccess 없음", sub: "소속 확인 생략", kind: "bad" },
              { title: "남의 데이터 수정", sub: "IDOR", kind: "bad" },
            ],
          },
        ],
      },
      {
        id: "fix",
        label: "해결",
        blocks: [
          {
            type: "p",
            items: ["권한 검사는 AOP 어노테이션 `@WorkplaceAccess` 한 줄로 붙습니다. 어려운 건 **어떤 등급을 붙이느냐**였습니다."],
          },
          {
            type: "code",
            lines: [
              "// 수정·완료: 같은 파일의 기존 수정 API와 같은 등급 (MEMBER)",
              '@PutMapping("/{planId}/evaluations/{evaluationId}")',
              "[[@WorkplaceAccess]]",
              "public ApiResponse<...> updateEvaluation(...)",
              "",
              "// 구독 상태 조회 4곳: 읽기 전용 → 보기 권한(VIEWER)도 통과",
              "[[@WorkplaceAccess(readOnly = true)]]",
              "public ApiResponse<...> getSubscriptionStatus(...)",
            ],
          },
          {
            type: "p",
            items: ["구독 상태 조회에 기본 등급을 붙였다면 보기 권한만 있는 사용자가 403을 받고, 프론트가 기본값으로 떨어지면서 **화면 전체가 잠기는 회귀**가 생겼을 겁니다. 보안 수정이 장애가 되지 않게, 조회 API는 `readOnly = true`로 열었습니다."],
          },
        ],
      },
      {
        id: "prevent",
        label: "재발 방지",
        blocks: [
          {
            type: "p",
            items: ["권한 검사가 붙은 메서드 726곳, 파일 99개를 전수 점검해 **수정 후 실제 누락 0건**을 확인했습니다. 어노테이션 대신 클래스 단위 권한이나 서비스 계층에서 검사하는 파일 3개는 왜 안전한지 따로 적었고, 누락을 다시 찾는 스캔 스크립트를 남겼습니다."],
          },
        ],
      },
      {
        id: "learned",
        label: "배운 것",
        blocks: [
          {
            type: "p",
            items: ["보안 수정도 회귀를 만듭니다. \"막는다\"보다 **\"누구까지 통과시키느냐\"**를 먼저 정해야 했습니다."],
          },
        ],
      },
    ],
  },
  {
    slug: "regulation-data",
    no: "04",
    tag: "Data",
    eyebrow: "CASE 04 · DATA",
    title: "법령 데이터 정확도 23%를 100%로",
    summary: "원문 대조 · 기준 데이터 재구축",
    headline: "\"법령 기준\"이라고 적혀 있던 데이터가\n법령과 23%만 맞았습니다.",
    stats: [
      { label: "법령 대비 정확도", value: "23% → 100%" },
      { label: "잘못 지정", value: "13종 → 0" },
      { label: "누락", value: "23종 → 0" },
    ],
    sections: [
      {
        id: "situation",
        label: "상황",
        blocks: [
          {
            type: "p",
            items: [
              "화학물질 상세 화면의 \"특별관리\" 칸이 계속 비어 있었습니다. 자동으로 채워지는 값인지 출처를 따라가 보니, 자동으로 채워지는 건 맞았지만 **원본 마스터 데이터가 법령과 크게 어긋나** 있었습니다.",
              "특별관리물질은 작업환경측정, 특수건강진단, 게시, 30년 기록 보존 의무가 따릅니다. 누락되면 고객사가 법정 의무를 모른 채 넘어가고, 잘못 지정되면 불필요한 관리 비용이 생깁니다.",
            ],
          },
        ],
      },
      {
        id: "result",
        label: "대조 결과",
        blocks: [
          {
            type: "table",
            head: ["항목", "정정 전", "정정 후"],
            columns: "minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr)",
            rows: [
              ["법령상 특별관리물질 (별표12)", "44종", "44종"],
              ["일치", "10종", { text: "33종", hl: true }],
              ["잘못 지정", "13종", { text: "0종", hl: true }],
              ["누락 (마스터에 CAS 있음)", "23종", { text: "0종", hl: true }],
              ["정확도", "10/44 (23%)", { text: "33/33 (100%)", hl: true }],
            ],
          },
          {
            type: "p",
            items: ["나머지 11종은 마스터에 해당 물질 행 자체가 없어서 별건으로 분리하고, 그 이유를 문서에 적었습니다."],
          },
        ],
      },
      {
        id: "method",
        label: "방법",
        blocks: [
          {
            type: "flow",
            nodes: [
              { title: "법령 원문 PDF", sub: "국가법령정보센터" },
              { title: "파싱", sub: "CAS 번호 추출" },
              { title: "CAS 완전일치 대조", sub: "DB 마스터와", kind: "key" },
              { title: "대조표 엑셀", sub: "근거 문서로 보관" },
            ],
          },
        ],
      },
      {
        id: "trap",
        label: "함정",
        blocks: [
          {
            type: "p",
            items: [
              "SQL을 고쳐도 운영에 반영되지 않았습니다. 이 프로젝트는 스키마를 JPA가 관리하고, 기준 데이터는 초기화 코드가 **파일명을 직접 지정한 SQL만** 실행하도록 제가 구성해 둔 구조였습니다. 마이그레이션 폴더의 SQL 87개 중 실제로 실행되는 건 4개뿐이었고, 기존 마스터 SQL은 **빈 DB일 때만** 돌아서 이미 데이터가 있는 운영 DB에는 닿지 않았습니다.",
              "그래서 **매 부팅마다 실행돼도 결과가 같은(멱등) 정정 SQL**을 새로 만들고 초기화 코드에 등록했습니다. 몇 번 실행돼도, 어떤 버전에서 올라와도 같은 상태가 됩니다.",
            ],
          },
        ],
      },
      {
        id: "learned",
        label: "배운 것",
        blocks: [
          {
            type: "p",
            items: ["\"법령 기준\"이라는 이름표는 근거가 아닙니다. 이후로 **법령 데이터는 원문으로 검증하고 대조표를 남기는 것**을 작업 방식으로 정했고, 건강검진 판정 기준과 유해인자 마스터도 같은 방식으로 다시 맞췄습니다."],
          },
        ],
      },
    ],
  },
];

export function getCase(slug: string): CaseStudy | undefined {
  return cases.find((c) => c.slug === slug);
}

/** 다음 사례(마지막이면 첫 사례로) */
export function nextCase(slug: string): CaseStudy {
  const i = cases.findIndex((c) => c.slug === slug);
  return cases[(i + 1) % cases.length];
}
