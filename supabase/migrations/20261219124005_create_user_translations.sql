create table public.translations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_text text not null,
  translated_text text not null,
  source_language_code text not null,
  target_language_code text not null,
  created_at timestamptz not null default now()
);

alter table public.translations enable row level security;
revoke all on public.translations from anon;
grant select, insert, delete on public.translations to authenticated;

create policy "Users can view their own translations"
  on public.translations for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own translations"
  on public.translations for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own translations"
  on public.translations for delete
  to authenticated
  using ((select auth.uid()) = user_id);
