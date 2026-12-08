-- ============================================================
-- Séjours & sorties : bouton d'action réglable + sorties à la journée gérées depuis le back-office.
-- À exécuter une fois dans Supabase (SQL Editor → Run). Sans risque si relancé.
--
--   type      : 'sejour' (séjour de plusieurs jours, en carte) ou 'sortie' (sortie à la journée, en tableau)
--   cta_mode  : où mène le bouton — 'inscriptions' (défaut), 'contact', 'url' ou 'aucun'
--   cta_url   : l'adresse quand cta_mode = 'url' (formulaire en ligne, HelloAsso, PDF…)
--   cta_label : le texte du bouton (vide = « S'inscrire »)
-- ============================================================

alter table public.sejours add column if not exists type      text not null default 'sejour';
alter table public.sejours add column if not exists cta_mode  text not null default 'inscriptions';
alter table public.sejours add column if not exists cta_url   text;
alter table public.sejours add column if not exists cta_label text;

alter table public.sejours drop constraint if exists sejours_type_check;
alter table public.sejours add constraint sejours_type_check check (type in ('sejour', 'sortie'));
alter table public.sejours drop constraint if exists sejours_cta_mode_check;
alter table public.sejours add constraint sejours_cta_mode_check check (cta_mode in ('inscriptions', 'contact', 'url', 'aucun'));
