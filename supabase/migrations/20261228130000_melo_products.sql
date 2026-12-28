-- 멜로벌룬 스토어 상품. 예전 커뮤니티 테이블과는 연결하지 않는다.
create table public.melo_products (
  id bigint primary key,                          -- 스마트스토어 상품번호
  name text not null,                             -- 사이트에 보이는 이름
  short text not null default '',                 -- 카드에 보이는 한 줄 설명
  store_name text not null,                       -- 스토어에 등록된 이름 그대로
  store_url text generated always as ('https://smartstore.naver.com/meloballoon/products/' || id::text) stored,
  list_price integer not null check (list_price >= 0),
  price integer not null check (price >= 0 and price <= list_price),
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'), -- [{"url","alt"}] 첫 번째가 대표
  category text[] not null default '{}',
  review_count integer not null default 0 check (review_count >= 0),
  review_score numeric(3,2) check (review_score between 0 and 5),
  stock_quantity integer,                         -- 공개하지 않는다
  naver_mid bigint unique,
  sort_order integer not null default 100,
  is_visible boolean not null default true,
  synced_at timestamptz,                          -- 스토어 자료를 가져온 시각
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.melo_products is '멜로벌룬 스마트스토어 상품. 사이트가 읽어서 보여 준다';

create function public.melo_touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger melo_products_touch before update on public.melo_products for each row execute function public.melo_touch_updated_at();
revoke execute on function public.melo_touch_updated_at() from public, anon, authenticated;

-- 방문자는 보이는 상품만 읽을 수 있고, 재고는 볼 수 없다. 쓰기는 대시보드와 서버 키로만 한다
alter table public.melo_products enable row level security;
revoke all on public.melo_products from anon, authenticated;
grant select (id, name, short, store_name, store_url, list_price, price, images, category, review_count, review_score, sort_order, is_visible, updated_at)
  on public.melo_products to anon, authenticated;
create policy "visible products are public" on public.melo_products for select to anon, authenticated using (is_visible);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('melo-products', 'melo-products', true, 5242880, array['image/webp']);
