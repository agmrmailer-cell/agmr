'use client'
import { useState, useEffect } from 'react'
import Icon from '@/components/ui/Icon'
import ImageUpload from '@/components/ui/ImageUpload'
import PdfUpload from '@/components/ui/PdfUpload'
import { createClient } from '@/lib/supabase-client'
import { logActivity } from '@/lib/activity'
import HelpTip from '@/components/ui/HelpTip'
import RichTextEditor from '@/components/admin/RichTextEditor'
import { richTextToPlain } from '@/lib/rich-text'
import { frenchError } from '@/lib/errors'
import { CTA_MODES, DEFAULT_CTA_LABEL, isValidCtaUrl, cleanDocuments } from '@/lib/sejour-cta'

const IMG_OPTIONS = {
  a: 'linear-gradient(135deg, #c4956a 0%, #8b5e3c 100%)',
  b: 'linear-gradient(135deg, #6aadbc 0%, #3a7d8c 100%)',
  c: 'linear-gradient(135deg, #c4a96a 0%, #8b7040 100%)',
  d: 'linear-gradient(135deg, #7a9e7e 0%, #4a6e4e 100%)',
  e: 'linear-gradient(135deg, #c47a8c 0%, #8c4a5c 100%)',
  f: 'linear-gradient(135deg, #9b8ec4 0%, #6b5e94 100%)',
}

const IMG_LABELS = { a: 'Terre chaude', b: 'Bleu mer', c: 'Or doux', d: 'Forêt', e: 'Crépuscule', f: 'Lavande' }

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={14}/></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export default function AdminSejoursSection() {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const supabase = createClient()

  const load = async () => {
    const { data, error } = await supabase
      .from('sejours')
      .select('*')
      .order('created_at')
    if (!error) setItems(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  // Vérifie que la page publique lit bien les séjours (clé de service configurée sur le serveur)
  const [siteCheck, setSiteCheck] = useState(null)
  useEffect(() => {
    fetch('/api/sejours/diagnostic', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(setSiteCheck)
      .catch(() => setSiteCheck(null))
  }, [items.length])

  const save = async (f) => {
    const isSortie = f.type === 'sortie'
    const kind = isSortie ? 'Sortie' : 'Séjour'
    const payload = {
      type:        isSortie ? 'sortie' : 'sejour',
      cta_mode:    f.cta_mode || 'inscriptions',
      cta_url:     f.cta_mode === 'url' ? (f.cta_url || '').trim() : null,
      cta_label:   (f.cta_label || '').trim() || null,
      cta_members_only: f.cta_members_only !== false,
      documents:   cleanDocuments(f.documents),
      titre:       f.titre,
      dates:       f.dates,
      transport:   f.transport || null,
      statut:      f.statut ?? 'ouvert',
      description: f.description || null,
      img:         f.img ?? 'a',
      image_url:   f.image_url || null,
    }
    const { error } = f.id
      ? await supabase.from('sejours').update(payload).eq('id', f.id)
      : await supabase.from('sejours').insert(payload)
    if (error) {
      // Colonnes absentes : le fichier SQL n'a pas encore été exécuté
      if (error.code === 'PGRST204' || /could not find the '(type|cta_\w+|documents)' column/i.test(error.message ?? ''))
        return "Ces réglages ne sont pas encore activés : exécutez le fichier supabase/sejours_adherents_documents.sql dans Supabase (SQL Editor → Run)."
      return frenchError(error)
    }
    await logActivity(supabase, { message: `${kind} ${f.id ? 'modifié' : 'créé'}${isSortie ? 'e' : ''} — ${f.titre}`, section: 'sejours', action: f.id ? 'update' : 'create' })
    setEditing(null); load()
    return null
  }

  const del = async (id) => {
    if (!confirm('Supprimer ce séjour ?')) return
    const sejour = items.find(i => i.id === id)
    await supabase.from('sejours').delete().eq('id', id)
    await logActivity(supabase, { message: `Séjour supprimé — ${sejour?.titre ?? ''}`, section: 'sejours', action: 'delete' })
    load()
  }

  const setStatut = async (id, statut) => {
    const sejour = items.find(i => i.id === id)
    await supabase.from('sejours').update({ statut }).eq('id', id)
    const label = statut === 'complet' ? 'marqué complet' : statut === 'ouvert' ? 'rouvert' : 'terminé'
    await logActivity(supabase, { message: `Séjour ${label} — ${sejour?.titre ?? ''}`, section: 'sejours', action: 'update' })
    load()
  }

  const blank = { type: 'sejour', titre: '', dates: '', transport: '', statut: 'ouvert', description: '', img: 'a', image_url: null, cta_mode: 'inscriptions', cta_url: '', cta_label: '', cta_members_only: true, documents: [] }
  const nbSorties = items.filter(i => i.type === 'sortie').length

  if (loading) return <div style={{ padding: 40, color: 'var(--ink-mute)' }}>Chargement…</div>

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Séjours &amp; sorties <HelpTip text="Gérez les séjours (plusieurs jours, affichés en cartes) et les sorties à la journée (affichées en tableau). Chacun peut être ouvert aux inscriptions, marqué complet ou terminé, et son bouton peut mener où vous voulez." position="right" /></h1>
          <p className="muted" style={{ margin: 0 }}>
            {items.length - nbSorties} séjour{items.length - nbSorties > 1 ? 's' : ''} · {nbSorties} sortie{nbSorties > 1 ? 's' : ''} · {items.filter(s => s.statut === 'ouvert').length} ouvert{items.filter(s => s.statut === 'ouvert').length > 1 ? 's' : ''}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <a className="btn btn-ghost btn-sm" href="/actualites/sejours" target="_blank" rel="noopener noreferrer">
            Voir la page →
          </a>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing({ ...blank, type: 'sortie' })}>
            <Icon name="plus" size={14}/> Nouvelle sortie
          </button>
          <button className="btn btn-primary" onClick={() => setEditing(blank)}>
            <Icon name="plus" size={16}/> Nouveau séjour <HelpTip text="Crée une fiche pour un nouveau voyage ou séjour. Renseignez le titre, les dates (en texte libre, ex : '14–21 mai 2026'), le moyen de transport et une description. Vous pouvez aussi ajouter une photo ou choisir une couleur de carte." position="bottom" />
          </button>
        </div>
      </div>

      {siteCheck && siteCheck.source !== 'service' && (
        <div className="notice notice-warn" role="alert" style={{ marginBottom: 20, padding: "14px 18px", borderRadius: "var(--r-md)", background: "#fff4e5", border: "1px solid #f0c68a", color: "#6b4a12", fontSize: "0.9rem", lineHeight: 1.5 }}>
          <strong>{siteCheck.source === null ? 'La page publique n’arrive pas à lire les séjours : elle n’en affiche aucun.' : 'La page publique lit les séjours en mode réduit.'}</strong><br/>
          {/permission denied/i.test(siteCheck.serviceError ?? '')
            ? <>La clé serveur est correcte, mais elle n’a pas le droit de lire la table des séjours. Dans Supabase → SQL Editor, exécutez le fichier <code>supabase/droits_cle_service.sql</code>, puis rechargez cette page.</>
            : <>
                {siteCheck.serviceKeyConfigured
                  ? 'La clé SUPABASE_SERVICE_ROLE_KEY configurée sur Vercel est refusée par Supabase (clé d’un autre projet ou ancienne clé).'
                  : 'La variable SUPABASE_SERVICE_ROLE_KEY n’est pas configurée sur Vercel.'}
                {' '}Dans Vercel → Settings → Environment Variables, ajoutez ou corrigez SUPABASE_SERVICE_ROLE_KEY (Supabase → Project Settings → API → clé « service_role »), puis redéployez.
              </>}
          {siteCheck.source === 'public' && ' En attendant, les séjours s’affichent, mais un bouton vers une adresse externe mène à la page S’inscrire, et les boutons et documents réservés aux adhérents ne s’ouvrent pas.'}
        </div>
      )}

      <table className="tbl">
        <thead>
          <tr>
            <th style={{ width: 48 }}></th>
            <th>Séjour</th>
            <th>Dates</th>
            <th>Transport</th>
            <th>Statut</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(s => (
            <tr key={s.id}>
              {/* Vignette */}
              <td style={{ padding: '8px 12px' }}>
                {s.image_url
                  ? <img src={s.image_url} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, display: 'block' }}/>
                  : <div style={{ width: 40, height: 40, borderRadius: 4, background: IMG_OPTIONS[s.img] ?? IMG_OPTIONS.a, flexShrink: 0 }}/>
                }
              </td>
              {/* Titre */}
              <td>
                <strong>{s.titre}</strong>
                {s.type === 'sortie' && <span className="badge" style={{ marginLeft: 8, fontSize: '0.66rem' }}>Sortie</span>}
                {s.cta_mode !== 'aucun' && s.cta_members_only !== false && <span className="muted" title="Bouton réservé aux adhérents" style={{ marginLeft: 8, fontSize: '0.78rem' }}>🔒 adhérents</span>}
                {Array.isArray(s.documents) && s.documents.length > 0 && <span className="muted" style={{ marginLeft: 8, fontSize: '0.78rem' }}>· {s.documents.length} document{s.documents.length > 1 ? 's' : ''}</span>}
                {s.cta_mode === 'aucun' && <span className="muted" style={{ marginLeft: 8, fontSize: '0.78rem' }}>· sans bouton</span>}
                {s.cta_mode === 'url' && s.cta_url && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 2, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Bouton → {s.cta_url}</div>}
                {s.cta_mode === 'contact' && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 2 }}>Bouton → page Contact</div>}
                {s.description && (
                  <div className="muted" style={{ fontSize: '0.82rem', marginTop: 2, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {richTextToPlain(s.description)}
                  </div>
                )}
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>{s.dates}</td>
              <td>{s.transport}</td>
              <td>
                {s.statut === 'ouvert'  && <span className="badge badge-ok">Ouverte</span>}
                {s.statut === 'complet' && <span className="badge badge-full">Complet</span>}
                {s.statut === 'passe'   && <span className="badge" style={{ background: 'var(--bg-deep)', color: 'var(--ink-mute)' }}>Terminé</span>}
              </td>
              <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                {s.statut === 'ouvert' && (
                  <button className="btn btn-sm btn-ghost" style={{ marginRight: 4 }} onClick={() => setStatut(s.id, 'complet')}>Complet</button>
                )}
                {(s.statut === 'complet' || s.statut === 'passe') && (
                  <button className="btn btn-sm btn-ghost" style={{ marginRight: 4 }} onClick={() => setStatut(s.id, 'ouvert')}>Rouvrir</button>
                )}
                <button className="btn btn-sm btn-ghost" style={{ color: 'var(--accent)', marginRight: 4 }} onClick={() => setStatut(s.id, 'passe')}>Terminer</button>
                <button className="icon-btn" onClick={() => setEditing(s)}><Icon name="edit" size={14}/></button>
                <button className="icon-btn" onClick={() => del(s.id)} style={{ marginLeft: 4 }}><Icon name="trash" size={14}/></button>
              </td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-mute)', padding: 48 }}>
                Aucun séjour ni sortie — <button className="btn btn-ghost btn-sm" onClick={() => setEditing(blank)}>Créer le premier</button>
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {editing && (
        <Modal title={editing.type === 'sortie' ? (editing.id ? 'Modifier la sortie' : 'Nouvelle sortie') : (editing.id ? 'Modifier le séjour' : 'Nouveau séjour')} onClose={() => setEditing(null)}>
          <SejourForm item={editing} onSave={save} onCancel={() => setEditing(null)}/>
        </Modal>
      )}
    </>
  )
}

function SejourForm({ item, onSave, onCancel }) {
  const [f, setF] = useState({
    type: 'sejour', cta_mode: 'inscriptions', ...item,
    cta_url: item.cta_url ?? '', cta_label: item.cta_label ?? '',
    cta_members_only: item.cta_members_only !== false,
    documents: Array.isArray(item.documents) ? item.documents.map(d => ({ titre: d.titre ?? '', url: d.url ?? '', members_only: !!d.members_only })) : [],
  })
  const docs = f.documents
  const setDoc = (i, k, v) => u('documents', docs.map((d, j) => (j === i ? { ...d, [k]: v } : d)))
  const moveDoc = (i, dir) => {
    const next = [...docs]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    u('documents', next)
  }
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const u = (k, v) => { setError(null); setF(p => ({ ...p, [k]: v })) }
  const isSortie = f.type === 'sortie'

  const submit = async () => {
    if (f.cta_mode === 'url' && !isValidCtaUrl(f.cta_url)) {
      setError('Indiquez une adresse complète, commençant par https://')
      return
    }
    const incomplete = docs.findIndex(d => (d.titre.trim() || d.url.trim()) && cleanDocuments([d]).length === 0)
    if (incomplete >= 0) {
      setError(`Document ${incomplete + 1} : donnez-lui un titre et ajoutez le fichier (ou une adresse https://…).`)
      return
    }
    setSaving(true)
    const err = await onSave(f)
    setSaving(false)
    if (err) setError(err)
  }

  // Aperçu : image réelle si disponible, sinon dégradé
  const preview = f.image_url
    ? <img src={f.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
    : null

  return (
    <div className="form">
      <div className="field">
        <label>Type</label>
        <select value={f.type} onChange={e => u('type', e.target.value)}>
          <option value="sejour">Séjour (plusieurs jours, affiché en carte avec photo)</option>
          <option value="sortie">Sortie à la journée (affichée dans le tableau)</option>
        </select>
      </div>

      {!isSortie && <ImageUpload
        label="Photo du séjour"
        value={f.image_url}
        onChange={url => u('image_url', url)}
        folder="sejours"
        height={180}
      />}

      {/* Couleur de secours (visible si pas d'image) */}
      {!isSortie && !f.image_url && (
        <div className="field">
          <label>Couleur de la carte <span style={{ fontWeight: 400, color: 'var(--ink-mute)' }}>(si pas de photo)</span></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            {Object.entries(IMG_OPTIONS).map(([key, grad]) => (
              <button key={key} type="button" title={IMG_LABELS[key]} onClick={() => u('img', key)}
                style={{ width: 28, height: 28, borderRadius: 6, background: grad, border: 'none', cursor: 'pointer', boxShadow: f.img === key ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--ink)' : '0 0 0 1px rgba(0,0,0,0.15)', transition: 'box-shadow 0.1s' }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="field">
        <label>{isSortie ? 'Nom de la sortie' : 'Titre du séjour'} <HelpTip text="Le nom du séjour tel qu'il apparaîtra sur le site. Exemple : 'Bretagne — Côte de granit rose'." position="right" /></label>
        <input value={f.titre} onChange={e => u('titre', e.target.value)} placeholder={isSortie ? 'Giverny — jardins de Monet' : 'Bretagne — Côte de granit rose'}/>
      </div>
      <div className="row-2">
        <div className="field">
          <label>Dates</label>
          <input value={f.dates} onChange={e => u('dates', e.target.value)} placeholder={isSortie ? '21 juin 2027' : '14 – 21 mai 2027'}/>
        </div>
        <div className="field">
          <label>Transport</label>
          <input value={f.transport ?? ''} onChange={e => u('transport', e.target.value)} placeholder="Car, Covoiturage, Train…"/>
        </div>
      </div>
      {!isSortie && (
        <div className="field">
          <label>Description</label>
          <RichTextEditor value={f.description ?? ''} onChange={v => u('description', v)} minHeight={90}/>
        </div>
      )}
      <div className="field">
        <label>Statut</label>
        <select value={f.statut} onChange={e => u('statut', e.target.value)}>
          <option value="ouvert">Inscriptions ouvertes</option>
          <option value="complet">Complet</option>
          <option value="passe">Terminé</option>
        </select>
      </div>

      <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--r-md)', padding: '14px 16px', display: 'grid', gap: 12 }}>
        <div style={{ fontWeight: 600 }}>
          Bouton d&apos;inscription <HelpTip text="Le bouton affiché quand les inscriptions sont ouvertes. Choisissez où il mène : la page S'inscrire du site, la page Contact, ou n'importe quelle adresse (Mon Club, formulaire en ligne, bulletin PDF…)." position="right" />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label>Le bouton mène vers</label>
          <select value={f.cta_mode} onChange={e => u('cta_mode', e.target.value)}>
            {CTA_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>
        {f.cta_mode === 'url' && (
          <div className="field" style={{ margin: 0 }}>
            <label>Adresse</label>
            <input value={f.cta_url} onChange={e => u('cta_url', e.target.value)} placeholder="https://… (adresse Mon Club, formulaire en ligne…)"/>
            <span className="muted" style={{ fontSize: '0.8rem' }}>Les adresses externes s&apos;ouvrent dans un nouvel onglet.</span>
          </div>
        )}
        {f.cta_mode !== 'aucun' && (
          <div className="field" style={{ margin: 0 }}>
            <label>Texte du bouton</label>
            <input value={f.cta_label} onChange={e => u('cta_label', e.target.value)} placeholder={DEFAULT_CTA_LABEL}/>
          </div>
        )}
        {f.cta_mode !== 'aucun' && (
          <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: '0.9rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={f.cta_members_only} onChange={e => u('cta_members_only', e.target.checked)} style={{ marginTop: 3 }}/>
            <span>
              <strong>Réservé aux adhérents</strong> — le mot de passe adhérents est demandé avant d&apos;ouvrir l&apos;inscription.
              L&apos;adresse du bouton n&apos;est pas visible des autres visiteurs.
            </span>
          </label>
        )}
      </div>

      <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--r-md)', padding: '14px 16px', display: 'grid', gap: 12 }}>
        <div style={{ fontWeight: 600 }}>
          Documents <HelpTip text="Programme, bulletin d'inscription, liste d'équipement… (PDF). Ils s'affichent sous le séjour. Cochez « Réservé aux adhérents » pour qu'un document ne soit visible qu'après le mot de passe adhérents." position="right" />
        </div>
        {docs.length === 0 && <div className="muted" style={{ fontSize: '0.86rem' }}>Aucun document joint.</div>}
        {docs.map((d, i) => (
          <div key={i} style={{ display: 'grid', gap: 8, padding: 12, background: 'var(--bg-elev)', borderRadius: 'var(--r-sm)' }}>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <div className="field" style={{ margin: 0, flex: 1 }}>
                <input value={d.titre} onChange={e => setDoc(i, 'titre', e.target.value)} placeholder="Titre (ex : Programme du séjour)" aria-label={`Titre du document ${i + 1}`}/>
              </div>
              <button type="button" className="icon-btn" title="Monter" disabled={i === 0} onClick={() => moveDoc(i, -1)}>↑</button>
              <button type="button" className="icon-btn" title="Descendre" disabled={i === docs.length - 1} onClick={() => moveDoc(i, 1)}>↓</button>
              <button type="button" className="icon-btn" title="Retirer ce document" onClick={() => u('documents', docs.filter((_, j) => j !== i))}><Icon name="trash" size={14}/></button>
            </div>
            <PdfUpload value={d.url || null} onChange={url => setDoc(i, 'url', url ?? '')} folder="sejours"/>
            {!d.url && (
              <div className="field" style={{ margin: 0 }}>
                <input value={d.url} onChange={e => setDoc(i, 'url', e.target.value)} placeholder="ou adresse d'un document en ligne : https://…" aria-label={`Adresse du document ${i + 1}`}/>
              </div>
            )}
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.86rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={d.members_only} onChange={e => setDoc(i, 'members_only', e.target.checked)}/>
              Réservé aux adhérents
            </label>
          </div>
        ))}
        <div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => u('documents', [...docs, { titre: '', url: '', members_only: false }])}>
            <Icon name="plus" size={13}/> Ajouter un document
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 10, marginTop: 8 }}>
        {error && <span style={{ marginRight: 'auto', color: 'var(--red)', fontSize: '0.88rem' }}>{error}</span>}
        <button className="btn btn-ghost" onClick={onCancel}>Annuler</button>
        <button className="btn btn-primary" disabled={!f.titre || !f.dates || saving} onClick={submit}>
          {saving ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </div>
  )
}
