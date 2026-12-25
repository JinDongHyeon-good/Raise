import type { NextRequest } from "next/server";
import { runAutoSummary } from "@/lib/auto-summary";
import { privateJson } from "@/lib/private-response";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 비밀값은 DB(Vault)에만 있다. 모양이 틀리면 DB에 묻지도 않는다 */
async function isAuthorized(token: string | null) {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return false;
  const { data, error } = (await getSupabaseAdminClient()?.rpc("auto_summary_token_ok", { p_token: token })) ?? {};
  if (error) console.error("[auto-summary] 비밀값 확인 실패", error.message);
  return data === true;
}

/**
 * 자동 요약 예약 실행 (Supabase pg_cron → supabase/sql/auto_summary_cron.sql).
 * ?dry=1 이면 어떤 영상을 고를지만 돌려주고 요약은 만들지 않는다 (YouTube 할당량만 쓴다).
 */
export async function POST(request: NextRequest) {
  if (!(await isAuthorized(request.headers.get("x-cron-token")))) {
    return privateJson({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const report = await runAutoSummary({ dryRun: request.nextUrl.searchParams.get("dry") === "1" });
    console.info("[auto-summary]", JSON.stringify(report));
    return privateJson(report, { status: report.errors.length > 0 && report.started.length === 0 ? 502 : 200 });
  } catch (error) {
    console.error("[auto-summary]", error instanceof Error ? error.message : error);
    return privateJson({ error: "failed" }, { status: 500 });
  }
}
