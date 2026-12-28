-- 멜로벌룬 스마트스토어 리뷰. 다른 판매처 리뷰는 넣지 않는다
create table public.melo_reviews (
  id bigint primary key,                          -- 네이버 리뷰 번호
  product_id bigint not null references public.melo_products (id) on delete cascade,
  reviewer text not null check (reviewer like '%*%'), -- 가려진 아이디만 넣는다
  rating smallint not null check (rating between 1 and 5),
  content text not null,                          -- 고객이 쓴 그대로
  product_option text not null default '',        -- 공개하지 않는다
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'), -- [{"url","alt"}] 첫 번째가 대표
  written_on date not null,
  sort_order integer not null default 100,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.melo_reviews is '멜로벌룬 스마트스토어 리뷰. 사이트가 읽어서 보여 준다';
create index melo_reviews_product_idx on public.melo_reviews (product_id);
create trigger melo_reviews_touch before update on public.melo_reviews for each row execute function public.melo_touch_updated_at();

alter table public.melo_reviews enable row level security;
revoke all on public.melo_reviews from anon, authenticated;
grant select (id, product_id, reviewer, rating, content, images, written_on, sort_order, is_visible, updated_at) on public.melo_reviews to anon, authenticated;
create policy "visible reviews are public" on public.melo_reviews for select to anon, authenticated using (is_visible);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('melo-reviews', 'melo-reviews', true, 5242880, array['image/webp']);
