import { supabase } from './supabase'
import { mergeSiteTexts } from './site-texts'
import { isHtml } from './rich-text'
import { sanitizeRichText } from './rich-text-sanitize'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { publicActions } from './sejour-cta'

// HTML issu de l'éditeur WYSIWYG nettoyé côté serveur (les composants client l'affichent tel quel)
const safeRich = value => (isHtml(value) ? sanitizeRichText(value) : value)

export async function getGymCourses() {
  const { data, error } = await supabase
    .from('gym_courses')
    .select('*')
    .eq('actif', true)
    .order('jour')
  if (error) { console.error(error); return [] }
  return data.map(c => ({
    id: c.id,
    jour: c.jour,
    heureDebut: c.heure_debut,
    heureFin: c.heure_fin,
    discipline: c.discipline,
    animateur: c.animateur,
    salle: c.salle,
    niveau: c.niveau,
    actif: c.actif,
    disc: c.disc,
    complet: c.complet ?? false,
    tag: c.tag ?? null,
    recurrence: c.recurrence ?? { type: 'weekly' },
  }))
}

export async function getActualites() {
  const { data, error } = await supabase
    .from('actualites')
    .select('*')
    .order('date', { ascending: false })
  if (error) { console.error(error); return [] }
  return data.map(n => ({
    id: n.id,
    cat: n.cat,
    date: n.date,
    title: n.title,
    excerpt: safeRich(n.excerpt),
    image_url: n.image_url ?? null,
  }))
}

function linkIsInDisplayWindow(link) {
  const now = Date.now()
  if (link.starts_at && new Date(link.starts_at).getTime() > now) return false
  if (link.ends_at && new Date(link.ends_at).getTime() < now) return false
  return true
}

export async function getExternalLinks(zone) {
  const { data, error } = await supabase
    .from('external_links')
    .select('*')
    .eq('active', true)
    .eq('members_only', false)
    .contains('zones', [zone])
    .order('ordre')
  if (error) { console.error(error); return [] }
  return (data ?? []).filter(linkIsInDisplayWindow).map(link => ({ ...link, description: safeRich(link.description) }))
}

// Séjours & sorties : lus côté serveur avec la clé de service, car l'adresse du bouton et
// les documents réservés ne sont pas lisibles publiquement (voir sejours_adherents_documents.sql).
// Seule la partie publique est transmise à la page.
// Si la clé de service manque ou est refusée, on se rabat sur les colonnes publiques pour que
// les séjours restent affichés (le bouton « adresse » renvoie alors vers la page S'inscrire).
const SEJOURS_PUBLIC_COLUMNS = 'id, titre, dates, transport, statut, description, img, created_at, image_url, type, cta_mode, cta_label, cta_members_only'
const SEJOURS_BASE_COLUMNS = 'id, titre, dates, transport, statut, description, img, created_at'

// Renvoie { data, source, errors } : source = 'service', 'public' ou null si tout a échoué
export async function readSejours() {
  const attempts = []
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    attempts.push(['clé de service', createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { fetch: (url, options = {}) => fetch(url, { ...options, cache: 'no-store' }) },
    }), '*'])
  } else {
    console.error('getSejours : SUPABASE_SERVICE_ROLE_KEY absente — lecture des colonnes publiques seulement')
  }
  attempts.push(['colonnes publiques', supabase, SEJOURS_PUBLIC_COLUMNS])
  attempts.push(['toutes les colonnes (ancienne base)', supabase, '*'])
  attempts.push(['colonnes de base', supabase, SEJOURS_BASE_COLUMNS])
  const errors = []
  for (const [name, client, columns] of attempts) {
    const { data, error } = await client.from('sejours').select(columns).order('created_at')
    if (!error) return { data: data ?? [], source: name === 'clé de service' ? 'service' : 'public', errors }
    errors.push(`${name} : ${error.message ?? error}`)
    console.error(`getSejours (${name}) :`, error.message ?? error)
  }
  return { data: [], source: null, errors }
}

export async function getSejours() {
  const { data } = await readSejours()
  return data.map(s => ({
    id: s.id,
    titre: s.titre,
    dates: s.dates,
    transport: s.transport,
    statut: s.statut,
    description: safeRich(s.description),
    img: s.img,
    image_url: s.image_url ?? null,
    type: s.type === 'sortie' ? 'sortie' : 'sejour',
    ...publicActions(s),
  }))
}

export async function getBureau() {
  const { data, error } = await supabase
    .from('bureau')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data.map(b => ({
    id: b.id,
    nom: b.nom,
    role: b.role,
    photo_url: b.photo_url ?? null,
    groupe: b.groupe ?? null,
    ordre: b.ordre ?? 0,
  }))
}


export async function getHomeBlocks() {
  const { data, error } = await supabase
    .from('home_blocks')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

export async function getSiteStats() {
  const { data, error } = await supabase
    .from('site_stats')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return { hero: [], band: [] } }
  return {
    hero: data.filter(s => s.section === 'hero').map(s => [s.valeur, s.label, s.id]),
    band: data.filter(s => s.section === 'band').map(s => [s.valeur, s.label, s.id]),
  }
}

// ── Nordique page blocks ─────────────────────────────────────
export async function getNordiquePageBlocks() {
  const { data, error } = await supabase.from('nordique_page_blocks').select('*').order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Santé page blocks ────────────────────────────────────────
export async function getSantePageBlocks() {
  const { data, error } = await supabase.from('sante_page_blocks').select('*').order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Asso page blocks ─────────────────────────────────────────
export async function getAssoPageBlocks() {
  const { data, error } = await supabase.from('asso_page_blocks').select('*').order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── AG documents ─────────────────────────────────────────────
export async function getAGDocuments() {
  const { data, error } = await supabase.from('ag_documents').select('*').order('saison', { ascending: false }).order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Rando page blocks ────────────────────────────────────────
export async function getRandoPageBlocks() {
  const { data, error } = await supabase
    .from('rando_page_blocks')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Rando jeudi groupes ──────────────────────────────────────
export async function getRandoJeudiGroupes() {
  const { data, error } = await supabase
    .from('rando_jeudi_groupes')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Gym page blocks ──────────────────────────────────────────
export async function getGymPageBlocks() {
  const { data, error } = await supabase
    .from('gym_page_blocks')
    .select('*')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Gym disciplines (public — visible only) ──────────────────
export async function getGymDisciplines() {
  const { data, error } = await supabase
    .from('gym_disciplines')
    .select('*')
    .eq('visible', true)
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Gym animateurs (public — visible only) ───────────────────
export async function getGymAnimateurs() {
  const { data, error } = await supabase
    .from('gym_animateurs')
    .select('*')
    .eq('visible', true)
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

// ── Vacances scolaires ───────────────────────────────────────
export async function getVacances() {
  const { data, error } = await supabase
    .from('vacances_scolaires')
    .select('*')
    .order('date_debut')
  if (error) { console.error(error); return [] }
  return data.map(v => ({
    id: v.id,
    nom: v.nom,
    dateDebut: v.date_debut,
    dateFin: v.date_fin,
    zone: v.zone,
  }))
}

export async function getTarifs() {
  const { data, error } = await supabase
    .from('tarifs')
    .select('*')
    .order('categorie')
    .order('ordre')
  if (error) { console.error(error); return [] }
  return data
}

export async function getGaleriePhotos() {
  const { data, error } = await supabase
    .from('galerie_photos')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) { console.error(error); return [] }
  return data
}

// Textes éditables d'une page (table site_texts) fusionnés avec les valeurs par défaut
export async function getSiteTexts(pageId) {
  const { data, error } = await supabase
    .from('site_texts')
    .select('key, value')
    .like('key', `${pageId}.%`)
  if (error) { console.error(error); return mergeSiteTexts(pageId) }
  return mergeSiteTexts(pageId, data ?? [])
}
