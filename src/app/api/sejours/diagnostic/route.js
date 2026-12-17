import { readSejours } from '@/lib/queries'

export const dynamic = 'force-dynamic'

// Pour le back-office : combien de séjours la page publique arrive à lire, et comment.
// Ne renvoie ni contenu ni clé : seulement un nombre et le mode de lecture.
export async function GET() {
  const { data, source, errors } = await readSejours()
  return Response.json({
    count: data.length,
    source,                                  // 'service' (normal), 'public' (clé de service absente ou refusée) ou null
    serviceKeyConfigured: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    failed: errors.length,
  }, { headers: { 'cache-control': 'no-store' } })
}
