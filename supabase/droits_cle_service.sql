-- ============================================================
-- Droits de la clé serveur (rôle service_role) sur les tables du site.
-- À exécuter une fois dans Supabase (SQL Editor → Run). Sans risque si relancé.
--
-- Pourquoi : sur le nouveau projet Supabase, les tables créées par nos scripts ne donnent pas
-- automatiquement de droits au rôle service_role. Le site l'utilise côté serveur (séjours,
-- boutons et documents réservés aux adhérents, espace adhérents…) : sans ces droits, Supabase
-- répond « permission denied for table … ».
-- Ce rôle n'est utilisé que par le serveur du site (clé secrète, jamais envoyée au navigateur).
-- ============================================================

grant usage on schema public to service_role;
grant all privileges on all tables    in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute        on all functions in schema public to service_role;

-- Et pour les tables créées plus tard
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
