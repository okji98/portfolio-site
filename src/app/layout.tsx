import type { Metadata } from "next";
import type { ReactNode } from "react";
// 폰트를 npm 패키지로 넣어 빌드 때 외부 요청이 없게 한다
import "@fontsource/ibm-plex-sans-kr/400.css";
import "@fontsource/ibm-plex-sans-kr/500.css";
import "@fontsource/ibm-plex-sans-kr/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import VisitTracker from "@/components/VisitTracker";

export const metadata: Metadata = {
  title: "옥현우 · Java Backend Developer",
  description: "결제가 돌아가는 산업안전보건 SaaS를 혼자 만들고 운영한 백엔드 개발자 포트폴리오",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        <VisitTracker />
      </body>
    </html>
  );
}
