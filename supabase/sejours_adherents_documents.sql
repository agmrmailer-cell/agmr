-- ============================================================
-- Séjours & sorties : bouton réglable, réservé aux adhérents, et documents joints.
-- À exécuter une fois dans Supabase (SQL Editor → Run). Sans risque si relancé.
-- Contient aussi sejours_bouton_sorties.sql : inutile de lancer les deux.
--
--   type             : 'sejour' (carte) ou 'sortie' (sortie à la journée, en tableau)
--   cta_mode         : où mène le bouton — 'inscriptions' (défaut), 'contact', 'url' ou 'aucun'
--   cta_url          : l'adresse quand cta_mode = 'url'
--   cta_label        : le texte du bouton (vide = « S'inscrire »)
--   cta_members_only : le bouton demande le mot de passe adhérents (oui par défaut)
--   documents        : documents joints [{ "titre", "url", "members_only" }]
--
-- Confidentialité : l'adresse du bouton et la liste des documents ne sont plus lisibles
-- publiquement. Le site les lit côté serveur et ne transmet aux visiteurs que ce qui est public ;
-- le reste n'est donné qu'après le mot de passe adhérents.
-- ============================================================

alter table public.sejours add column if not exists type             text    not null default 'sejour';
alter table public.sejours add column if not exists cta_mode         text    not null default 'inscriptions';
alter table public.sejours add column if not exists cta_url          text;
alter table public.sejours add column if not exists cta_label        text;
alter table public.sejours add column if not exists cta_members_only boolean not null default true;
alter table public.sejours add column if not exists documents        jsonb   not null default '[]'::jsonb;

alter table public.sejours drop constraint if exists sejours_type_check;
alter table public.sejours add constraint sejours_type_check check (type in ('sejour', 'sortie'));
alter table public.sejours drop constraint if exists sejours_cta_mode_check;
alter table public.sejours add constraint sejours_cta_mode_check check (cta_mode in ('inscriptions', 'contact', 'url', 'aucun'));
alter table public.sejours drop constraint if exists sejours_documents_check;
alter table public.sejours add constraint sejours_documents_check check (jsonb_typeof(documents) = 'array');

-- Lecture publique limitée aux colonnes affichées à tous
revoke select on table public.sejours from anon;
grant select (id, titre, dates, transport, statut, description, img, created_at, image_url,
              type, cta_mode, cta_label, cta_members_only)
  on table public.sejours to anon;
