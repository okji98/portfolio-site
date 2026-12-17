"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * 방문 알림을 서버(/api/track)로 보내는 컴포넌트. 화면에는 아무것도 그리지 않는다.
 *
 * - ?from=회사명 으로 들어오면 그 값을 탭이 닫힐 때까지 기억해서, 다른 페이지로 옮겨도 같이 보낸다.
 * - 같은 탭에서 같은 페이지를 다시 열면 보내지 않는다 (알림 폭탄 방지).
 * - ?me=1 로 한 번 들어오면 이 브라우저에서는 영영 보내지 않는다 (내 방문 제외).
 */
export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("me") === "1") localStorage.setItem("pf-me", "1");
      if (localStorage.getItem("pf-me") === "1") return;

      const from = params.get("from");
      if (from) sessionStorage.setItem("pf-from", from);

      const seenKey = `pf-seen:${pathname}`;
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, "1");

      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: pathname,
          from: sessionStorage.getItem("pf-from"),
          referrer: document.referrer || null,
        }),
        keepalive: true, // 페이지를 바로 떠나도 요청은 끝까지 보낸다
      });
    } catch {
      // 저장소를 막아둔 브라우저 등: 알림만 포기하고 화면은 그대로 둔다
    }
  }, [pathname]);

  return null;
}
