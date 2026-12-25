-- 자동 요약 예약 실행 — 하루 5번(KST 07·10·13·17·21시) 사이트의 /api/cron/auto-summary 를 부른다.
-- ai_hard_limit.sql 다음에 실행한다. 여러 번 실행해도 안전하다.
--
-- 호출용 비밀값은 이 스크립트가 DB 안에서 무작위로 만들어 Vault 에 넣는다. 사람이 보거나 입력할 일이 없고,
-- 환경변수·코드에도 없다. 사이트는 받은 값을 auto_summary_token_ok 로 DB에 물어 확인한다.
--
-- 하루 개수는 Amplify 환경변수 AUTO_SUMMARY_DAILY_LIMIT 로 정한다 (기본 10, 최대 20, 0이면 끔. 바꾸면 재배포).
-- 실행 횟수를 바꾸면 src/lib/auto-summary.ts 의 RUNS_PER_DAY 도 같이 바꾼다.

create extension if not exists pg_cron;
create extension if not exists pg_net;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'auto_summary_token') then
    perform vault.create_secret(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'auto_summary_token');
  end if;
end $$;

create or replace function public.auto_summary_token_ok(p_token text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from vault.decrypted_secrets where name = 'auto_summary_token' and decrypted_secret = p_token
  );
$$;
revoke all on function public.auto_summary_token_ok(text) from public, anon, authenticated;
grant execute on function public.auto_summary_token_ok(text) to service_role;

-- pg_cron 은 UTC 기준: 22·01·04·08·12시 = KST 07·10·13·17·21시
select cron.schedule(
  'auto-summary',
  '0 1,4,8,12,22 * * *',
  $$
  select net.http_post(
    url := 'https://jjindong.com/api/cron/auto-summary',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-token', (select decrypted_secret from vault.decrypted_secrets where name = 'auto_summary_token')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

notify pgrst, 'reload schema';

-- 끄기:
--   select cron.unschedule('auto-summary');
-- 비밀값 바꾸기 (유출이 의심될 때 — 다음 실행부터 새 값을 쓴다):
--   select vault.update_secret((select id from vault.secrets where name = 'auto_summary_token'),
--     replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));
-- 최근 실행 결과 (어떤 영상을 시작했는지 content 에 나온다):
--   select created, status_code, content, error_msg from net._http_response order by created desc limit 10;
