// Calcule les nouvelles valeurs « ordre » d'une liste remise dans un nouvel ordre.
// - items : les lignes [{ id, ordre }] DANS LE NOUVEL ORDRE
// Réutilise les valeurs existantes (triées) quand elles sont toutes différentes, pour ne pas
// bousculer les autres groupes de la même table ; sinon renumérote 10, 20, 30…
// Renvoie seulement les lignes dont l'ordre change : [{ id, ordre, before }]
export function newOrders(items) {
  const values = items.map(i => i.ordre ?? 0).sort((a, b) => a - b)
  const unique = values.every((v, i) => i === 0 || v > values[i - 1])
  const target = unique ? values : items.map((_, i) => (i + 1) * 10)
  return items
    .map((item, i) => ({ id: item.id, ordre: target[i], before: item.ordre ?? 0 }))
    .filter(o => o.ordre !== o.before)
}

// Déplace l'élément d'indice « from » d'un cran (dir = -1 vers le haut, +1 vers le bas)
export function moveBy(list, from, dir) {
  const to = from + dir
  if (to < 0 || to >= list.length) return null
  const next = [...list]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}

// Applique des changements d'ordre dans Supabase
export async function saveOrders(supabase, table, changes) {
  const results = await Promise.all(changes.map(c => supabase.from(table).update({ ordre: c.ordre }).eq('id', c.id)))
  const failed = results.find(r => r.error)
  if (failed) throw failed.error
}
