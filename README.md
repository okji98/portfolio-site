# 옥현우 포트폴리오

Java 백엔드 개발자 옥현우의 포트폴리오 사이트입니다.

- 메인: 소개, 숫자로 본 성과, 프로젝트 2개, 문제 해결 사례 4개
- 프로젝트 상세: SAFETY112, 보호구 관리 시스템
- 사례 상세: 상황 → 원인 → 해결 → 검증 → 배운 것

## 실행

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # 배포 전 빌드 확인
```

## 구조

```
src/
├── app/                  # 페이지 (App Router)
│   ├── page.tsx          # 메인
│   ├── projects/         # 프로젝트 상세 2개
│   └── cases/[slug]/     # 사례 상세 (빌드 때 4개 정적 생성)
├── components/ui.tsx     # 공통 UI (표, 흐름도, 코드 블록, 상세 레이아웃)
└── data/cases.ts         # 사례 내용 (글은 여기만 고치면 됨)
```

Next.js 15 · React 19 · TypeScript
