// Vérification du mot de passe adhérents (côté serveur uniquement).
// Mot de passe défini dans l'admin (table privée site_settings), sinon variable d'environnement ADHERENTS_ACCESS_CODE.

export async function getExpectedCode(admin) {
  const { data } = await admin.from('site_settings').select('value').eq('key', 'members_password').maybeSingle()
  return data?.value?.trim() || process.env.ADHERENTS_ACCESS_CODE || null
}

// Renvoie null si le mot de passe est bon, sinon une réponse d'erreur à renvoyer telle quelle
export async function checkMembersCode(admin, code) {
  const expected = await getExpectedCode(admin)
  if (!expected) {
    return Response.json(
      { ok: false, error: "Le mot de passe adhérents n'est pas encore défini (Réglages → Mot de passe adhérents)." },
      { status: 500 },
    )
  }
  if (typeof code !== 'string' || code.trim() !== expected) {
    return Response.json({ ok: false, error: 'Mot de passe incorrect' }, { status: 401 })
  }
  return null
}
