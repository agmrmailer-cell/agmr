// Bouton d'action (« S'inscrire ») d'un séjour ou d'une sortie : où il mène, et avec quel texte.
//   cta_mode : 'inscriptions' (défaut) | 'contact' | 'url' (adresse libre) | 'aucun'
//   cta_url  : adresse utilisée quand cta_mode = 'url'
//   cta_label: texte du bouton (défaut « S'inscrire »)

export const CTA_MODES = [
  { value: 'inscriptions', label: "Page « S'inscrire » du site" },
  { value: 'contact',      label: 'Page Contact du site' },
  { value: 'url',          label: 'Autre adresse (formulaire, HelloAsso, PDF…)' },
  { value: 'aucun',        label: 'Pas de bouton' },
]

export const DEFAULT_CTA_LABEL = "S'inscrire"

// Adresse acceptée : lien web, e-mail, téléphone ou page du site (commençant par /)
export function isValidCtaUrl(url) {
  const u = String(url ?? '').trim()
  return /^https?:\/\/[^\s]+\.[^\s]+/i.test(u) || /^mailto:[^\s@]+@[^\s@]+$/i.test(u) || /^tel:[+\d\s.-]+$/i.test(u) || /^\/[^\s/][^\s]*$|^\/$/.test(u)
}

// Renvoie { href, label, external } ou null s'il ne faut pas de bouton
export function sejourCta(s) {
  const label = (s?.cta_label ?? '').trim() || DEFAULT_CTA_LABEL
  const mode = s?.cta_mode || 'inscriptions'
  if (mode === 'aucun') return null
  if (mode === 'contact') return { href: '/contact', label, external: false }
  if (mode === 'url') {
    const url = String(s.cta_url ?? '').trim()
    if (!isValidCtaUrl(url)) return { href: '/inscriptions', label, external: false }
    return { href: url, label, external: !url.startsWith('/') }
  }
  return { href: '/inscriptions', label, external: false }
}
