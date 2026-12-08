-- ============================================================
-- Espaces de stockage des fichiers (corrige l'erreur « Bucket not found » à l'envoi d'une image).
-- À exécuter une fois dans Supabase (SQL Editor → Run). Sans risque si relancé.
--
--   galerie   : toutes les images du site (photos, accueil, bureau, animateurs, galerie…)
--   documents : les PDF (assemblée générale, tarifs…)
--
-- Les fichiers sont lisibles par tous (ils sont affichés sur le site public) ;
-- seuls les administrateurs (inscrits dans « Gestion des accès ») peuvent en ajouter, remplacer ou supprimer.
-- ============================================================

-- Fonction de contrôle (identique à celle de mise_a_jour_novembre_2026.sql)
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from admin_profiles p
    where lower(p.email) = lower(auth.jwt() ->> 'email')
  );
$$;
grant execute on function public.is_admin() to authenticated;

-- 1. Création des espaces (ou mise à jour s'ils existent déjà)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('galerie',   'galerie',   true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']),
  ('documents', 'documents', true, 20971520, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Règles d'accès aux fichiers
drop policy if exists "agmr_files_public_read"  on storage.objects;
drop policy if exists "agmr_files_admin_insert" on storage.objects;
drop policy if exists "agmr_files_admin_update" on storage.objects;
drop policy if exists "agmr_files_admin_delete" on storage.objects;

create policy "agmr_files_public_read" on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('galerie', 'documents'));

create policy "agmr_files_admin_insert" on storage.objects for insert
  to authenticated
  with check (bucket_id in ('galerie', 'documents') and public.is_admin());

create policy "agmr_files_admin_update" on storage.objects for update
  to authenticated
  using (bucket_id in ('galerie', 'documents') and public.is_admin())
  with check (bucket_id in ('galerie', 'documents') and public.is_admin());

create policy "agmr_files_admin_delete" on storage.objects for delete
  to authenticated
  using (bucket_id in ('galerie', 'documents') and public.is_admin());
