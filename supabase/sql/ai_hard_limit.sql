-- AI 호출 총량 제한 — 어떤 경로로 부르든 Gemini 호출 직전에 여기서 허가를 받는다 (여러 번 실행해도 안전)
--
-- ai_usage(사용자별 하루 횟수)와 별개인 마지막 안전장치:
--   - 확인과 기록이 한 번에 일어나 동시에 몰려도 한도를 넘지 않는다
--   - 한도 값은 이 DB 안에만 있고, 서버 키(service_role)로도 고치거나 사용량을 지울 수 없다
--     → 사이트·워커·Supabase 서버 키가 유출돼도 우리 코드로 나가는 AI 비용은 이 한도에서 멈춘다
--   - 막지 못하는 것: Google 서비스 계정 키 자체가 유출되면 Google 을 직접 부를 수 있다 → Google Cloud 쪽 할당량으로 막아야 한다
--
-- 사이트·워커의 새 버전보다 먼저 실행할 것. 이 함수가 없으면 AI 기능이 (안전하게) 멈춘다.

begin;

create table if not exists public."AI_HARD_LIMIT" (
  scope text primary key,
  per_hour integer not null check (per_hour >= 0),
  per_day integer not null check (per_day >= 0)
);
create table if not exists public."AI_HARD_USAGE" (
  scope text not null,
  hour timestamptz not null,
  used integer not null default 0,
  primary key (scope, hour)
);
alter table public."AI_HARD_LIMIT" enable row level security;
alter table public."AI_HARD_USAGE" enable row level security;
revoke all on public."AI_HARD_LIMIT", public."AI_HARD_USAGE" from public, anon, authenticated, service_role;

-- 이미 있으면 그대로 둔다 (직접 바꾼 값을 되돌리지 않게)
insert into public."AI_HARD_LIMIT" (scope, per_hour, per_day) values
  ('gemini_call', 200, 500), -- Gemini 호출 수. 10분 영상 요약 하나가 6~8번쯤 쓴다
  ('auto_video', 20, 20),    -- 자동 요약이 새로 시작하는 영상 수
  ('auto_run', 4, 12)        -- 자동 요약 실행 수 (YouTube 할당량 보호)
on conflict (scope) do nothing;

/** 한 번 써도 되면 기록하고 true, 한도를 넘거나 모르는 scope 면 false. p_day_limit 는 한도를 더 낮출 때만 쓰인다 */
create or replace function public.ai_take(p_scope text, p_day_limit integer default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  lim public."AI_HARD_LIMIT"%rowtype;
  this_hour timestamptz := date_trunc('hour', now());
  day_start timestamptz := date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  used_hour integer;
  used_day integer;
begin
  select * into lim from public."AI_HARD_LIMIT" where scope = p_scope;
  if not found then return false; end if;

  -- 같은 scope 는 한 줄로 세운다 (동시 요청으로 한도 넘기기 방지)
  perform pg_advisory_xact_lock(hashtextextended('ai_take:' || p_scope, 0));

  select coalesce(sum(used) filter (where hour = this_hour), 0), coalesce(sum(used), 0)
    into used_hour, used_day
    from public."AI_HARD_USAGE" where scope = p_scope and hour >= day_start;
  if used_hour >= lim.per_hour or used_day >= least(lim.per_day, coalesce(p_day_limit, lim.per_day)) then
    return false;
  end if;

  insert into public."AI_HARD_USAGE" (scope, hour, used) values (p_scope, this_hour, 1)
    on conflict (scope, hour) do update set used = public."AI_HARD_USAGE".used + 1;
  return true;
end $$;

revoke all on function public.ai_take(text, integer) from public, anon, authenticated;
grant execute on function public.ai_take(text, integer) to service_role;

commit;

notify pgrst, 'reload schema';

-- 한도 바꾸기 (SQL Editor 에서만 가능). 0 으로 하면 그 즉시 모든 AI 호출이 멈춘다:
--   update public."AI_HARD_LIMIT" set per_day = 0 where scope = 'gemini_call';
-- 최근 사용량:
--   select * from public."AI_HARD_USAGE" order by hour desc limit 48;
