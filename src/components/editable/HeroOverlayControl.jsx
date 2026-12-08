import { getEditMode } from '@/lib/edit-mode'
import { canEditSrc } from '@/lib/permissions'
import HeroOverlayControlClient from './HeroOverlayControlClient'

// Réglage du voile vert de la bannière d'accueil, en mode édition seulement
export default async function HeroOverlayControl({ src, value, hasPhoto }) {
  if (!src || !canEditSrc(await getEditMode(), src)) return null
  // key : repart de la valeur enregistrée après un rafraîchissement (ex. après « Annuler »)
  return <HeroOverlayControlClient key={value} src={src} value={value} hasPhoto={hasPhoto}/>
}
