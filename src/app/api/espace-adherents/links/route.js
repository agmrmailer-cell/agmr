import { createAdminClient } from '@/lib/supabase-admin'
import { isHtml } from '@/lib/rich-text'
import { sanitizeRichText } from '@/lib/rich-text-sanitize'
import { checkMembersCode } from '@/lib/members-code'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

function isCurrent(link) {
  const now = Date.now()
  if (link.starts_at && new Date(link.starts_at).getTime() > now) return false
  if (link.ends_at && new Date(link.ends_at).getTime() < now) return false
  return true
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const supabase = createAdminClient()
  const denied = await checkMembersCode(supabase, body.code)
  if (denied) return denied

  // Zones protégées par le mot de passe adhérents
  //  - espace-adherents : liens marqués « réservés aux adhérents »
  //  - planning-rando   : tous les liens du planning (non public pour des raisons de sécurité)
  const zone = body.zone === 'planning-rando' ? 'planning-rando' : 'espace-adherents'

  let query = supabase
    .from('external_links')
    .select('*')
    .eq('active', true)
    .contains('zones', [zone])
    .order('ordre')
  if (zone === 'espace-adherents') query = query.eq('members_only', true)
  const { data, error } = await query

  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 })

  return Response.json({
    ok: true,
    links: (data ?? []).filter(isCurrent).map(link => ({
      ...link,
      description: isHtml(link.description) ? sanitizeRichText(link.description) : link.description,
    })),
  })
}
