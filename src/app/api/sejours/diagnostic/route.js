import { readSejours } from '@/lib/queries'

export const dynamic = 'force-dynamic'

// Décrit la clé de service SANS la révéler : son format, le rôle et le projet qu'elle désigne
function describeServiceKey() {
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '')
  if (!key) return { present: false }
  const trimmed = key.trim()
  const info = {
    present: true,
    hasSpacesOrQuotes: trimmed !== key || /^["']|["']$/.test(trimmed),
    format: trimmed.startsWith('sb_secret_') ? 'nouvelle clé secrète (sb_secret_…)'
      : trimmed.startsWith('sb_publishable_') ? 'clé publique (sb_publishable_…) — ce n’est pas la clé secrète'
      : trimmed.split('.').length === 3 ? 'ancienne clé JWT (eyJ…)'
      : 'format inconnu',
  }
  if (trimmed.split('.').length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(trimmed.split('.')[1], 'base64url').toString('utf8'))
      const urlRef = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname.split('.')[0]
      info.role = payload.role ?? null                       // doit valoir « service_role »
      info.sameProjectAsUrl = payload.ref ? payload.ref === urlRef : null
      info.expired = payload.exp ? payload.exp * 1000 < Date.now() : false
    } catch {
      info.format = 'JWT illisible'
    }
  }
  if (trimmed === (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()) info.sameAsAnonKey = true
  return info
}

// Pour le back-office : combien de séjours la page publique arrive à lire, et comment.
// Ne renvoie ni contenu ni clé : un nombre, le mode de lecture et la raison d'un refus.
export async function GET() {
  const { data, source, errors } = await readSejours()
  return Response.json({
    count: data.length,
    source,                                  // 'service' (normal), 'public' (clé de service absente ou refusée) ou null
    serviceKeyConfigured: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    failed: errors.length,
    serviceError: errors.find(e => e.startsWith('clé de service'))?.replace(/^clé de service : /, '') ?? null,
    serviceKey: describeServiceKey(),
  }, { headers: { 'cache-control': 'no-store' } })
}
