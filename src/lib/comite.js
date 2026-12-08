// Groupes du comité directeur, dans l'ordre d'affichage.
// Les anciens intitulés « Bureau » enregistrés en base sont convertis à l'affichage
// (et remplacés au prochain enregistrement de la fiche).
export const GROUPES_COMITE = ['Comité exécutif', "Responsables d'activités", 'Membres du comité']
export const GROUPE_PAR_DEFAUT = 'Membres du comité'

const ANCIENS = {
  'bureau exécutif': 'Comité exécutif',
  'bureau executif': 'Comité exécutif',
  'membres du bureau': 'Membres du comité',
  'bureau': 'Comité',
}

export function normalizeGroupe(g) {
  const v = String(g ?? '').trim()
  if (!v) return GROUPE_PAR_DEFAUT
  return ANCIENS[v.toLowerCase()] ?? v
}
