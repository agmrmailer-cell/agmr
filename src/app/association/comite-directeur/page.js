export const dynamic = 'force-dynamic'
import { GROUPES_COMITE, normalizeGroupe } from '@/lib/comite'
import { ACTIVITES_ANIMATEUR, activiteOf } from '@/lib/animateurs'
import Header from '@/components/shell/Header'
import Banner from '@/components/shell/Banner'
import Footer from '@/components/shell/Footer'
import { getBureau, getGymAnimateurs, getSiteTexts } from '@/lib/queries'
import PageHeader from '@/components/shell/PageHeader'
import Editable from '@/components/editable/Editable'
import { textSrc, rowSrc } from '@/lib/editable-src'
import ImageEditButton from '@/components/editable/ImageEditButton'
import { TeamCardFrame, TeamAddTile } from '@/components/editable/TeamEditTools'
import { getEditMode } from '@/lib/edit-mode'
import { canEditTable } from '@/lib/permissions'

export const metadata = { title: 'Comité Directeur — AGMR' }

// Carte d'une personne (membre du comité ou animateur). En mode édition : nom, rôle et activités
// modifiables en cliquant dessus, et une petite barre (⠿ glisser pour déplacer, groupe / activité, suppression).
// - frame : réglages d'édition passés à TeamCardFrame (null hors mode édition)
function TeamCard({ table, item, disc = false, frame }) {
  return (
    <TeamCardFrame edit={!!frame} table={table} id={item.id} name={item.nom} {...frame}>
      <div
        className="team-photo"
        style={item.photo_url ? { backgroundImage: `url(${item.photo_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
      >
        <ImageEditButton src={rowSrc(table, item.id, 'photo_url')} value={item.photo_url} aspect={1} folder="equipe" position="center"/>
        {!item.photo_url && <div className="team-photo-initial">{item.nom?.charAt(0)?.toUpperCase() ?? '?'}</div>}
      </div>
      <div className="team-body">
        <div className="team-name"><Editable plain src={rowSrc(table, item.id, 'nom')} value={item.nom} label="Nom"/></div>
        <div className="team-role"><Editable plain src={rowSrc(table, item.id, 'role')} value={item.role} label="Rôle"/></div>
        {disc && <div className="team-disc"><Editable plain src={rowSrc(table, item.id, 'disciplines')} value={item.disciplines} label="Activités animées"/></div>}
      </div>
    </TeamCardFrame>
  )
}

const nextOrdre = list => Math.max(0, ...list.map(x => x.ordre || 0)) + 1
const zoneOf = (key, field, value, list) => ({ key, field, value, items: list.map(x => ({ id: x.id, ordre: x.ordre ?? 0 })) })

export default async function ComitePage() {
  const [bureau, animateurs, t, editMode] = await Promise.all([getBureau(), getGymAnimateurs(), getSiteTexts('comite'), getEditMode()])
  const canBureau = canEditTable(editMode, 'bureau')
  const canAnim = canEditTable(editMode, 'gym_animateurs')
  const groupeOptions = GROUPES_COMITE.map(g => ({ value: g, label: g }))
  const activiteOptions = ACTIVITES_ANIMATEUR.map(a => ({ value: a.value, label: a.label }))

  return (
    <div className="page-shell">
      <Banner/>
      <Header/>
      <main className="page-main">
        <PageHeader t={t} page="comite"/>

        <section className="section">
          <div className="container">

            {/* Comité : un bloc par groupe (en mode édition, tous les groupes pour pouvoir y ajouter quelqu'un) */}
            {(() => {
              const groups = bureau.reduce((acc, b) => {
                const g = normalizeGroupe(b.groupe)
                if (!acc[g]) acc[g] = []
                acc[g].push(b)
                return acc
              }, {})
              const ORDER = GROUPES_COMITE
              const sorted = (canBureau ? ORDER : ORDER.filter(g => groups[g])).concat(Object.keys(groups).filter(g => !ORDER.includes(g)))
              return sorted.map((groupe, gi) => (
                <div key={groupe} style={{ marginBottom: gi < sorted.length - 1 ? 56 : 0 }}>
                  <h2 style={{ fontSize: "1.6rem", marginBottom: 24 }}>{groupe}</h2>
                  <div className="team-grid team-grid-compact">
                    {(groups[groupe] ?? []).map(b => (
                      <TeamCard key={b.id} table="bureau" item={b} frame={canBureau && {
                        kind: 'Membre', options: groupeOptions,
                        zone: zoneOf(`bureau|${groupe}`, 'groupe', groupe, groups[groupe]),
                      }}/>
                    ))}
                    {canBureau && (
                      <TeamAddTile table="bureau" kind="Membre" label="Ajouter un membre" nextOrdre={nextOrdre(bureau)}
                        row={{ nom: 'Nouveau membre', role: '', groupe }}/>
                    )}
                  </div>
                </div>
              ))
            })()}

            {/* Une section par activité : Animateurs Gym, puis Animateurs Randonnée */}
            {ACTIVITES_ANIMATEUR.map((act, ai) => {
              const list = animateurs.filter(a => activiteOf(a) === act.value)
              return (
                <section key={act.value} id={`animateurs-${act.value}`} aria-labelledby={`animateurs-${act.value}-titre`} style={{ marginTop: bureau.length > 0 || ai > 0 ? 72 : 0 }}>
                <h2 id={`animateurs-${act.value}-titre`} style={{ fontSize: "2rem", marginBottom: 28 }}><Editable plain src={textSrc('comite', `animateurs_${act.value}_titre`)} value={t[`animateurs_${act.value}_titre`]}/></h2>
                {list.length === 0 && !canAnim && <Editable src={textSrc('comite', 'animateurs_vide')} value={t.animateurs_vide} style={{ color: "var(--ink-mute)" }}/>}
                {(list.length > 0 || canAnim) && (
                  <div className="team-grid team-grid-compact">
                    {list.map(a => (
                      <TeamCard key={a.id} table="gym_animateurs" item={a} disc frame={canAnim && {
                        kind: 'Animateur', options: activiteOptions,
                        zone: zoneOf(`anim|${act.value}`, 'activite', act.value, list),
                      }}/>
                    ))}
                    {canAnim && (
                      <TeamAddTile table="gym_animateurs" kind="Animateur" label={`Ajouter un animateur ${act.label.toLowerCase()}`} nextOrdre={nextOrdre(animateurs)}
                        row={{ nom: 'Nouvel animateur', role: '', disciplines: '', visible: true, activite: act.value }}/>
                    )}
                  </div>
                )}
                </section>
              )
            })}

          </div>
        </section>
      </main>
      <Footer/>
    </div>
  )
}
