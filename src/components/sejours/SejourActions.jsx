'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import Icon from '@/components/ui/Icon'
import { fetchSejourAccess, getStoredCode, storeCode } from '@/lib/members-access'

// Ouvre la partie réservée aux adhérents d'un séjour (adresse du bouton, documents réservés).
// Le mot de passe déjà saisi ailleurs (espace adhérents, planning rando…) est réutilisé.
function useMembersAccess(id) {
  const [access, setAccess] = useState(null)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const pending = useRef(null) // action à faire une fois l'accès obtenu

  const load = useCallback(async code => {
    const data = await fetchSejourAccess(code, id)
    storeCode(code)
    setAccess(data)
    return data
  }, [id])

  const withAccess = useCallback(async then => {
    if (access) { then?.(access); return }
    const stored = getStoredCode()
    if (stored) {
      setBusy(true)
      try { const data = await load(stored); setBusy(false); then?.(data); return } catch (e) {
        setBusy(false)
        if (e.status !== 401) { alert(e.message); return }
        storeCode('')
      }
    }
    pending.current = then
    setAsking(true)
  }, [access, load])

  const dialog = asking ? (
    <MembersCodeDialog
      onCancel={() => { setAsking(false); pending.current = null }}
      onSubmit={async code => {
        const data = await load(code)
        setAsking(false)
        const then = pending.current
        pending.current = null
        then?.(data)
      }}
    />
  ) : null

  return { access, withAccess, busy, dialog }
}

function MembersCodeDialog({ onSubmit, onCancel }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const submit = async e => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true); setError(null)
    try { await onSubmit(code.trim()) } catch (err) { setError(err.message); setLoading(false) }
  }

  // Affiché seulement après un clic : on est toujours dans le navigateur
  return createPortal(
    <div className="modal-back" onClick={onCancel}>
      <form className="modal members-dialog" onClick={e => e.stopPropagation()} onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="members-dialog-title">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Icon name="lock" size={18}/>
          <h3 id="members-dialog-title" style={{ margin: 0, fontFamily: 'var(--serif)', fontSize: '1.4rem', fontWeight: 500 }}>Réservé aux adhérents</h3>
        </div>
        <p style={{ color: 'var(--ink-soft)', fontSize: '0.92rem', margin: '0 0 16px' }}>
          Saisissez le mot de passe adhérents communiqué par l&apos;association.
        </p>
        <input
          type="password"
          autoFocus
          value={code}
          onChange={e => { setCode(e.target.value); setError(null) }}
          placeholder="Mot de passe adhérents"
          autoComplete="current-password"
          style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--line-strong)', borderRadius: 'var(--r-sm)', font: 'inherit', background: 'var(--bg-card)', color: 'var(--ink)' }}
        />
        {error && <div style={{ color: 'var(--red, #a3341b)', fontSize: '0.86rem', marginTop: 8 }}>{error}</div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          <Link href="/inscriptions" style={{ fontSize: '0.84rem', color: 'var(--ink-mute)' }}>Pas encore adhérent ?</Link>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>Annuler</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !code.trim()}>{loading ? 'Vérification…' : 'Valider'}</button>
          </div>
        </div>
      </form>
    </div>,
    document.body,
  )
}

function go(cta) {
  if (!cta) { alert('Les inscriptions ne sont plus ouvertes.'); return }
  if (cta.external) window.open(cta.href, '_blank', 'noopener,noreferrer') || window.location.assign(cta.href)
  else window.location.assign(cta.href)
}

// Bouton d'inscription d'un séjour / d'une sortie
export function SejourCta({ id, cta, className = 'btn btn-primary btn-sm' }) {
  const { withAccess, busy, dialog } = useMembersAccess(id)
  if (!cta) return null

  if (!cta.membersOnly) {
    return cta.external
      ? <a className={className} href={cta.href} target="_blank" rel="noopener noreferrer">{cta.label}</a>
      : <Link className={className} href={cta.href}>{cta.label}</Link>
  }

  return (
    <>
      <button type="button" className={`${className} sejour-cta-locked`} disabled={busy} onClick={() => withAccess(data => go(data.cta))} title="Réservé aux adhérents : le mot de passe adhérents vous sera demandé">
        <Icon name="lock" size={13}/> {busy ? 'Vérification…' : cta.label}
      </button>
      <span className="sejour-cta-note">Réservé aux adhérents</span>
      {dialog}
    </>
  )
}

const FileIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
  </svg>
)

// Documents joints (programme, bulletin…) : publics affichés directement, réservés après le mot de passe
export function SejourDocs({ id, documents = [], membersDocs = 0 }) {
  const { access, withAccess, busy, dialog } = useMembersAccess(id)
  if (!documents.length && !membersDocs) return null
  const reserved = access?.documents ?? []

  return (
    <div className="sejour-docs">
      {documents.map((d, i) => (
        <a key={`p${i}`} href={d.url} target="_blank" rel="noopener noreferrer"><FileIcon/> {d.titre}</a>
      ))}
      {reserved.map((d, i) => (
        <a key={`m${i}`} href={d.url} target="_blank" rel="noopener noreferrer" className="is-members"><FileIcon/> {d.titre}</a>
      ))}
      {membersDocs > 0 && !access && (
        <button type="button" className="sejour-docs-locked" disabled={busy} onClick={() => withAccess()}>
          <Icon name="lock" size={12}/> {busy ? 'Vérification…' : `${membersDocs} document${membersDocs > 1 ? 's' : ''} réservé${membersDocs > 1 ? 's' : ''} aux adhérents`}
        </button>
      )}
      {dialog}
    </div>
  )
}
