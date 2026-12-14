-- Theo's Bible plan builder: screenshots and files with feedback
-- Run once in Supabase > SQL Editor > New query > Run. (Also included in schema.sql.)

-- Up to 3 attachment paths per message
alter table public.feedback add column if not exists attachments text[] not null default '{}';
alter table public.feedback drop constraint if exists feedback_attachments_max3;
alter table public.feedback add constraint feedback_attachments_max3 check (cardinality(attachments) <= 3);

-- A private storage bucket: images and PDFs up to 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('feedback', 'feedback', false, 5242880,
        array['image/png','image/jpeg','image/webp','image/gif','image/heic','image/heif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Anyone can upload into it; nobody can list or read files through the website.
-- The owner sees them in Supabase > Storage > feedback.
drop policy if exists "anyone can upload feedback files" on storage.objects;
create policy "anyone can upload feedback files" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'feedback');

notify pgrst, 'reload schema';
