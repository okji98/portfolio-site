import { NextResponse } from "next/server";

/**
 * 방문 알림 → 슬랙.
 * SLACK_WEBHOOK_URL 환경변수가 없으면 아무것도 하지 않는다 (로컬 개발 중에는 알림이 안 간다).
 * IP나 개인을 알아내는 정보는 다루지 않고, 나라(Vercel이 붙여주는 헤더)만 쓴다.
 */
const PAGE_NAMES: Record<string, string> = {
  "/": "메인",
  "/projects/safety112": "SAFETY112 상세",
  "/projects/ppe": "보호구 시스템 상세",
  "/cases/billing-lazy-loading": "사례 01 · 정기결제",
  "/cases/payment-record-rollback": "사례 02 · 결제 기록",
  "/cases/workplace-access": "사례 03 · 권한",
  "/cases/regulation-data": "사례 04 · 법령 데이터",
};

const BOT = /bot|crawler|spider|preview|slurp|facebookexternalhit|vercel/i;

/** 사용자가 넣은 값은 길이를 자르고 슬랙 서식 문자를 지워서 그대로 찍히게 한다 */
function clean(value: unknown, max = 60): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  return value.slice(0, max).replace(/[<>&*_~`|]/g, "");
}

export async function POST(req: Request) {
  const webhook = process.env.SLACK_WEBHOOK_URL;
  if (!webhook) return new NextResponse(null, { status: 204 });

  const ua = req.headers.get("user-agent") ?? "";
  if (BOT.test(ua)) return new NextResponse(null, { status: 204 });

  let body: { path?: unknown; from?: unknown; referrer?: unknown };
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 400 });
  }

  const path = clean(body.path, 100) ?? "/";
  const page = PAGE_NAMES[path] ?? path;
  const from = clean(body.from);
  const referrer = clean(body.referrer, 120);
  const country = req.headers.get("x-vercel-ip-country") ?? "?";
  const device = /mobile/i.test(ua) ? "휴대폰" : "PC";

  const lines = [
    from ? `*${from}* 링크로 방문 → ${page}` : `포트폴리오 방문 → ${page}`,
    `${device} · ${country}${referrer ? ` · 유입: ${referrer}` : ""}`,
  ];

  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: lines.join("\n") }),
    });
  } catch {
    // 슬랙이 잠깐 안 받아도 방문자 화면에는 영향이 없게 조용히 넘어간다
  }
  return new NextResponse(null, { status: 204 });
}
