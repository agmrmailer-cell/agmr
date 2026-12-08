'use client'
import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'
import { saveEditable } from '@/lib/editable-save'
import { pushHistory } from '@/lib/edit-history'
import { frenchError } from '@/lib/errors'

function notify(message, type = 'ok') {
  window.dispatchEvent(new CustomEvent('agmr-edit-toast', { detail: { message, type } }))
}

// Curseur « Voile vert » : l'aperçu change en direct, l'enregistrement se fait au relâchement
export default function HeroOverlayControlClient({ src, value, hasPhoto }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [, startTransition] = useTransition()
  const [pct, setPct] = useState(value)
  const [saved, setSaved] = useState(value)
  const [busy, setBusy] = useState(false)

  const preview = v => {
    setPct(v)
    const overlay = document.querySelector('.hero-overlay')
    if (overlay) overlay.style.opacity = String(v / 100)
  }
  const save = async () => {
    if (pct === saved) return
    setBusy(true)
    try {
      await saveEditable(supabase, src, pct)
      pushHistory('Voile de la photo d’accueil', [{ type: 'value', src, value: saved }])
      setSaved(pct)
      notify(`Voile vert réglé à ${pct} %`)
      startTransition(() => router.refresh())
    } catch (e) {
      notify(frenchError(e), 'error')
      preview(saved)
    }
    setBusy(false)
  }

  if (!hasPhoto) {
    return <div className="hero-overlay-control is-off">Voile vert : ajoutez d’abord une photo de fond</div>
  }
  return (
    <label className="hero-overlay-control" onClick={e => e.stopPropagation()}>
      <span>Voile vert</span>
      <input
        type="range" min="0" max="100" step="5" value={pct} disabled={busy}
        aria-label="Opacité du voile vert"
        onChange={e => preview(Number(e.target.value))}
        onPointerUp={save} onKeyUp={save} onBlur={save}
      />
      <output>{pct} %</output>
    </label>
  )
}
