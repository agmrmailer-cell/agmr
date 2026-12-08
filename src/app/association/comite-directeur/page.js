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

export const metadata = { title: 'Comité Directeur — AGMR' }

export default async function ComitePage() {
  const [bureau, animateurs, t] = await Promise.all([getBureau(), getGymAnimateurs(), getSiteTexts('comite')])

  return (
    <div className="page-shell">
      <Banner/>
      <Header/>
      <main className="page-main">
        <PageHeader t={t} page="comite"/>

        <section className="section">
          <div className="container">

            {/* Groupement par catégorie */}
            {(() => {
              const groups = bureau.reduce((acc, b) => {
                const g = normalizeGroupe(b.groupe)
                if (!acc[g]) acc[g] = []
                acc[g].push(b)
                return acc
              }, {})
              const ORDER = GROUPES_COMITE
              const sorted = ORDER.filter(g => groups[g]).concat(Object.keys(groups).filter(g => !ORDER.includes(g)))
              return sorted.map((groupe, gi) => (
                <div key={groupe} style={{ marginBottom: gi < sorted.length - 1 ? 56 : 0 }}>
                  <h2 style={{ fontSize: "1.6rem", marginBottom: 24 }}>{groupe}</h2>
                  <div className="team-grid">
                    {groups[groupe].map(b => (
                      <div key={b.id} className="team-card">
                        <div
                          className="team-photo"
                          style={b.photo_url ? { backgroundImage: `url(${b.photo_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                        >
                          <ImageEditButton src={rowSrc('bureau', b.id, 'photo_url')} value={b.photo_url} aspect={1} folder="equipe" position="center"/>
                          {!b.photo_url && <div className="team-photo-initial">{b.nom.charAt(0)}</div>}
                        </div>
                        <div className="team-body">
                          <div className="team-name">{b.nom}</div>
                          <div className="team-role">{b.role}</div>
                        </div>
                      </div>
                    ))}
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
                {list.length === 0 && <Editable src={textSrc('comite', 'animateurs_vide')} value={t.animateurs_vide} style={{ color: "var(--ink-mute)" }}/>}
                {list.length > 0 && <div className="team-grid">
                  {list.map(a => (
                    <div key={a.id} className="team-card">
                      <div
                        className="team-photo"
                        style={a.photo_url ? { backgroundImage: `url(${a.photo_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                      >
                        <ImageEditButton src={rowSrc('gym_animateurs', a.id, 'photo_url')} value={a.photo_url} aspect={1} folder="equipe" position="center"/>
                        {!a.photo_url && <div className="team-photo-initial">{a.nom?.charAt(0)?.toUpperCase() ?? '?'}</div>}
                      </div>
                      <div className="team-body">
                        <div className="team-name">{a.nom}</div>
                        <div className="team-role">{a.role}</div>
                        {a.disciplines && <div className="team-disc">{a.disciplines}</div>}
                      </div>
                    </div>
                  ))}
                </div>}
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
