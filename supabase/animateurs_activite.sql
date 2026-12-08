-- ============================================================
-- Animateurs : activité (Gym ou Randonnée), choisie dans un menu déroulant du back-office.
-- À exécuter une fois dans Supabase (SQL Editor → Run). Sans risque si relancé.
-- Les animateurs existants sont classés en Gym ; changez ensuite ceux de la randonnée dans l'admin.
-- ============================================================

alter table public.gym_animateurs add column if not exists activite text not null default 'gym';
alter table public.gym_animateurs drop constraint if exists gym_animateurs_activite_check;
alter table public.gym_animateurs add constraint gym_animateurs_activite_check check (activite in ('gym', 'randonnee'));
