-- ============================================================
-- Content only for signed-in readers ("Why I built this": the full story and the family photo)
-- Run once in the Supabase SQL editor. Safe to run again.
--
-- The rows themselves (the story in English and German, and the photo) are NOT kept in this
-- repository, because the repository and the website files are public. They are added with
-- the separate file the owner keeps privately (members-story.sql), which upserts:
--   story.en      the full story as HTML (English)
--   story.de      the full story as HTML (German)
--   family-photo  the photo as a data URL (data:image/webp;base64,...)
-- ============================================================

create table if not exists public.members_content (
  key        text primary key,
  body       text not null,
  updated_at timestamptz not null default now()
);
alter table public.members_content enable row level security;

-- Signed-in readers can read it; visitors who are not signed in (the "anon" role) get nothing.
drop policy if exists "signed-in readers see member content" on public.members_content;
create policy "signed-in readers see member content" on public.members_content
  for select to authenticated using (true);
-- No insert, update or delete policies: only the owner changes it, in the SQL editor.

revoke all on public.members_content from anon;
grant select on public.members_content to authenticated;

notify pgrst, 'reload schema';
