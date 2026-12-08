// Activité d'un animateur (colonne gym_animateurs.activite, voir supabase/animateurs_activite.sql)
export const ACTIVITES_ANIMATEUR = [
  { value: 'gym',       label: 'Gym',        titre: 'Animateurs Gym' },
  { value: 'randonnee', label: 'Randonnée',  titre: 'Animateurs Randonnée' },
]

// Sans activité enregistrée (base pas encore mise à jour) : Gym
export const activiteOf = a => (a?.activite === 'randonnee' ? 'randonnee' : 'gym')

export const activiteLabel = a => ACTIVITES_ANIMATEUR.find(x => x.value === activiteOf(a)).label

export const MISSING_ACTIVITE_MESSAGE =
  "Le choix de l'activité n'est pas encore activé : exécutez le fichier supabase/animateurs_activite.sql dans Supabase (SQL Editor → Run)."

export const isMissingActiviteColumn = err =>
  !!err && (err.code === 'PGRST204' || /could not find the 'activite' column/i.test(err.message ?? ''))
