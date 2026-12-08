'use client'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'
import { logActivity } from '@/lib/activity'
import { frenchError } from '@/lib/errors'
import { pushHistory } from '@/lib/edit-history'
import { isMissingActiviteColumn, MISSING_ACTIVITE_MESSAGE } from '@/lib/animateurs'
import { newOrders, saveOrders } from '@/lib/reorder'

// Édition visuelle des cartes « Comité » (table bureau) et « Animateurs » (table gym_animateurs) :
// glisser-déposer pour changer l'ordre (ou le groupe / l'activité), menu déroulant, suppression, ajout.
// Affiché seulement en mode édition, pour un administrateur qui a le droit sur la table.

function notify(message, type = 'ok') {
  window.dispatchEvent(new CustomEvent('agmr-edit-toast', { detail: { message, type } }))
}

const stop = e => { e.preventDefault(); e.stopPropagation() }

function useTableAction() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [busy, setBusy] = useState(false)
  const [, startTransition] = useTransition()
  const run = async (fn, okMessage, logMessage) => {
    setBusy(true)
    try {
      await fn(supabase)
      await logActivity(supabase, { message: `Édition visuelle - ${logMessage}`, section: 'edition-visuelle', action: 'update' })
      notify(okMessage)
      startTransition(() => router.refresh())
    } catch (e) {
      notify(isMissingActiviteColumn(e) || /column .*activite/i.test(e?.message ?? '') ? MISSING_ACTIVITE_MESSAGE : frenchError(e), 'error')
    }
    setBusy(false)
  }
  return { run, busy }
}

// Carte en cours de glissement (partagée entre toutes les cartes de la page)
let dragging = null

// Cadre d'une carte. Sans « edit », simple <div class="team-card">.
// - zone : { key, field, value, items: [{ id, ordre }] } — le groupe affiché (ordre d'affichage)
// - options : valeurs possibles de zone.field pour le menu déroulant [{ value, label }]
export function TeamCardFrame({ edit, table, id, name, kind, zone, options, children }) {
  const { run, busy } = useTableAction()
  const [drop, setDrop] = useState(null)
  const [isDragged, setIsDragged] = useState(false)

  if (!edit) return <div className="team-card">{children}</div>

  const change = next => run(async supabase => {
    const { error } = await supabase.from(table).update({ [zone.field]: next }).eq('id', id)
    if (error) throw error
    pushHistory(`${kind} « ${name} » déplacé`, [{ type: 'update', table, id, patch: { [zone.field]: zone.value } }])
  }, 'Modification enregistrée', `${kind} « ${name} » : ${zone.field} = ${next}`)

  const remove = () => {
    if (!confirm(`Retirer « ${name} » de la page ?\n\nVous pourrez l'annuler avec le bouton « Annuler » de la barre du haut tant que cet onglet reste ouvert.`)) return
    run(async supabase => {
      const { data: row, error: readError } = await supabase.from(table).select('*').eq('id', id).maybeSingle()
      if (readError) throw readError
      const { error } = await supabase.from(table).delete().eq('id', id)
      if (error) throw error
      if (row) pushHistory(`${kind} « ${name} » supprimé`, [{ type: 'insert', table, row }])
    }, `${kind} supprimé`, `${kind} supprimé « ${name} »`)
  }

  // ── Glisser-déposer ──
  const onDragStart = e => {
    dragging = { table, id, name, kind, zone }
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', name ?? '')
    const card = e.currentTarget.closest('.team-card')
    if (card) e.dataTransfer.setDragImage(card, 20, 20)
    setIsDragged(true)
  }
  const onDragEnd = () => { dragging = null; setIsDragged(false) }
  const accepts = () => dragging && dragging.table === table && dragging.id !== id
  const onDragOver = e => {
    if (!accepts()) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    const r = e.currentTarget.getBoundingClientRect()
    const pos = e.clientX > r.left + r.width / 2 ? 'after' : 'before'
    if (drop !== pos) setDrop(pos)
  }
  const onDragLeave = e => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(null) }
  const onDrop = e => {
    if (!accepts()) return
    e.preventDefault()
    const moved = dragging
    const after = drop === 'after'
    setDrop(null)
    dragging = null
    const sameZone = moved.zone.key === zone.key
    const movedItem = moved.zone.items.find(i => i.id === moved.id) ?? { id: moved.id, ordre: 0 }
    const list = zone.items.filter(i => i.id !== moved.id)
    const at = list.findIndex(i => i.id === id) + (after ? 1 : 0)
    list.splice(at, 0, movedItem)
    const changes = newOrders(list)
    if (sameZone && changes.length === 0) return
    run(async supabase => {
      if (!sameZone) {
        const { error } = await supabase.from(table).update({ [zone.field]: zone.value }).eq('id', moved.id)
        if (error) throw error
      }
      await saveOrders(supabase, table, changes)
      const undo = [{ type: 'orders', table, orders: changes.map(c => ({ id: c.id, ordre: c.before })) }]
      if (!sameZone) undo.push({ type: 'update', table, id: moved.id, patch: { [moved.zone.field]: moved.zone.value } })
      pushHistory(`${moved.kind} « ${moved.name} » déplacé`, undo)
    }, `${moved.kind} déplacé`, `${moved.kind} « ${moved.name} » déplacé`)
  }

  const cls = ['team-card', 'is-editing', busy && 'is-busy', isDragged && 'is-dragged', drop && `drop-${drop}`].filter(Boolean).join(' ')
  const opts = options && !options.some(o => o.value === zone.value) ? [...options, { value: zone.value, label: zone.value }] : options

  return (
    <div className={cls} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      <div className="team-card-tools" onClick={stop}>
        <span className="team-card-handle" draggable onDragStart={onDragStart} onDragEnd={onDragEnd}
          title="Glisser pour déplacer (vers une autre place ou un autre groupe)" aria-label={`Déplacer « ${name} »`}>⠿</span>
        {opts && (
          <select
            aria-label={zone.field === 'activite' ? 'Activité' : 'Groupe'}
            title={zone.field === 'activite' ? 'Activité' : 'Groupe'}
            value={zone.value}
            disabled={busy}
            onClick={e => e.stopPropagation()}
            onChange={e => change(e.target.value)}
          >
            {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
        <button type="button" className="danger" disabled={busy} title={`Supprimer « ${name} »`} onClick={e => { stop(e); remove() }}>✕</button>
      </div>
      {children}
    </div>
  )
}

// Tuile « + Ajouter » en fin de grille : crée une fiche, puis on remplit nom, rôle… directement sur la carte
export function TeamAddTile({ table, row, label, kind, nextOrdre }) {
  const { run, busy } = useTableAction()
  const add = () => run(async supabase => {
    const { data, error } = await supabase.from(table).insert({ ...row, ordre: nextOrdre }).select('id').single()
    if (error) throw error
    if (data?.id) pushHistory(`${kind} ajouté`, [{ type: 'delete', table, id: data.id }])
  }, `${kind} ajouté : cliquez sur son nom pour le modifier`, `${kind} ajouté (${table})`)

  return (
    <button type="button" className="team-add" disabled={busy} onClick={e => { stop(e); add() }}>
      {busy ? 'Ajout…' : `+ ${label}`}
    </button>
  )
}
