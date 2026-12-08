// Bannière d'accueil : voile vert (dégradé « forêt ») posé par-dessus la photo de fond.
// content.overlay_opacite : opacité du voile en %, de 0 (photo seule) à 100 (voile plein).
export const DEFAULT_HERO_OVERLAY = 55

export function heroOverlayPercent(content) {
  const n = Number(content?.overlay_opacite)
  if (!Number.isFinite(n) || content?.overlay_opacite === '' || content?.overlay_opacite == null) return DEFAULT_HERO_OVERLAY
  return Math.min(100, Math.max(0, Math.round(n)))
}

// Opacité réellement appliquée : sans photo, le voile vert reste plein (c'est le fond)
export function heroOverlayOpacity(content) {
  return content?.photo_url ? heroOverlayPercent(content) / 100 : 1
}
