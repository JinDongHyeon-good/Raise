/**
 * AI 호출 총량 제한 (서버 전용) — DB 함수 ai_take (supabase/sql/ai_hard_limit.sql) 에 허가를 받는다.
 * 한도 값은 DB에만 있고 서버 키로도 바꿀 수 없다. 확인할 수 없으면 호출하지 않는다 (fail closed).
 */
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export type AiScope = "gemini_call" | "auto_video" | "auto_run";

export class AiHardLimitError extends Error {}

/** 한 번 써도 되면 true (사용량에 기록됨), 한도에 닿았으면 false. 확인에 실패하면 던진다 */
export async function takeAi(scope: AiScope, dayLimit?: number): Promise<boolean> {
  const admin = getSupabaseAdminClient();
  if (!admin) throw new Error("SUPABASE_SECRET_KEY가 없어 AI 한도를 확인할 수 없습니다.");
  const { data, error } = await admin.rpc("ai_take", { p_scope: scope, p_day_limit: dayLimit ?? null });
  if (error) throw new Error(`AI 한도 확인 실패: ${error.message}`);
  return data === true;
}
