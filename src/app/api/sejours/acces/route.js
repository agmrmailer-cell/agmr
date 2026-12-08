import { createAdminClient } from '@/lib/supabase-admin'
import { checkMembersCode } from '@/lib/members-code'
import { cleanDocuments, sejourCta } from '@/lib/sejour-cta'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// Partie réservée aux adhérents d'un séjour / d'une sortie : adresse du bouton d'inscription
// et documents réservés. Donnée seulement avec le bon mot de passe adhérents.
export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const admin = createAdminClient()
  const denied = await checkMembersCode(admin, body.code)
  if (denied) return denied

  if (typeof body.id !== 'string' || !body.id) {
    return Response.json({ ok: false, error: 'Séjour inconnu' }, { status: 400 })
  }

  const { data, error } = await admin.from('sejours').select('*').eq('id', body.id).maybeSingle()
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 })
  if (!data) return Response.json({ ok: false, error: 'Séjour introuvable' }, { status: 404 })

  const open = data.statut !== 'complet' && data.statut !== 'passe'
  return Response.json({
    ok: true,
    cta: open ? sejourCta(data) : null,
    documents: cleanDocuments(data.documents).filter(d => d.members_only).map(({ titre, url }) => ({ titre, url })),
  })
}
