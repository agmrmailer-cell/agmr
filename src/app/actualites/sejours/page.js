export const dynamic = 'force-dynamic'
import Link from 'next/link'
import Header from '@/components/shell/Header'
import Banner from '@/components/shell/Banner'
import Footer from '@/components/shell/Footer'
import { getSejours, getSiteTexts } from '@/lib/queries'
import PageHeader from '@/components/shell/PageHeader'
import Editable from '@/components/editable/Editable'
import { textSrc, rowSrc } from '@/lib/editable-src'
import ImageEditButton from '@/components/editable/ImageEditButton'
import { sejourCta } from '@/lib/sejour-cta'

export const metadata = { title: 'Séjours & Sorties — AGMR' }

const IMG_STYLES = {
  a: "linear-gradient(135deg, #c4956a 0%, #8b5e3c 100%)",
  b: "linear-gradient(135deg, #6aadbc 0%, #3a7d8c 100%)",
  c: "linear-gradient(135deg, #c4a96a 0%, #8b7040 100%)",
}

// Bouton d'action d'un séjour / d'une sortie (destination réglée dans le back-office)
function CtaButton({ item, className = 'btn btn-primary btn-sm' }) {
  const cta = sejourCta(item)
  if (!cta) return null
  return cta.external
    ? <a className={className} href={cta.href} target="_blank" rel="noopener noreferrer">{cta.label}</a>
    : <Link className={className} href={cta.href}>{cta.label}</Link>
}

export default async function SejoursPage() {
  const [all, t] = await Promise.all([getSejours(), getSiteTexts('sejours')])
  const sejours = all.filter(s => s.type !== 'sortie')
  // Sorties à la journée : les sorties terminées ne sont plus affichées
  const sorties = all.filter(s => s.type === 'sortie' && s.statut !== 'passe')
  return (
    <div className="page-shell">
      <Banner/>
      <Header/>
      <main className="page-main">
        <PageHeader t={t} page="sejours"/>

        <section className="section">
          <div className="container">
            <h2 style={{ fontFamily: "var(--serif)", fontSize: "2rem", marginBottom: 28 }}><Editable plain src={textSrc('sejours', 'saison_titre')} value={t.saison_titre}/></h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 64 }}>
              {sejours.map(s => (
                <div key={s.id} className="sejour-page-card">
                  <div className="sejour-page-img" style={{
                    background: IMG_STYLES[s.img] || IMG_STYLES.a,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    ...(s.image_url ? { backgroundImage: `url(${s.image_url})` } : {}),
                  }}>
                    <ImageEditButton src={rowSrc('sejours', s.id, 'image_url')} value={s.image_url} folder="sejours"/>
                  </div>
                  <div className="sejour-page-body">
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 6 }}>
                      {s.transport}
                    </div>
                    <div style={{ fontFamily: "var(--serif)", fontSize: "1.6rem", fontWeight: 500, marginBottom: 8 }}><Editable plain src={rowSrc('sejours', s.id, 'titre')} value={s.titre}/></div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.88rem", color: "var(--ink-mute)", marginBottom: 10 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <Editable plain src={rowSrc('sejours', s.id, 'dates')} value={s.dates}/>
                    </div>
                    <Editable src={rowSrc('sejours', s.id, 'description')} value={s.description} style={{ color: "var(--ink-soft)", fontSize: "0.94rem", margin: 0 }}/>
                  </div>
                  <div className="sejour-page-status">
                    {s.statut === "ouvert" && <>
                      <span className="badge badge-ok" style={{ fontSize: "0.68rem", letterSpacing: "0.1em" }}>Inscriptions ouvertes</span>
                      <CtaButton item={s}/>
                    </>}
                    {s.statut === "complet" && <span className="badge badge-full">Complet</span>}
                    {s.statut === "passe" && <span className="badge" style={{ background: "var(--bg-deep)", color: "var(--ink-mute)" }}>Terminé</span>}
                  </div>
                </div>
              ))}
            </div>

            {sorties.length > 0 && <>
              <h2 style={{ fontFamily: "var(--serif)", fontSize: "2rem", marginBottom: 8 }}>Sorties à la journée</h2>
              <p style={{ color: "var(--ink-mute)", fontSize: "0.94rem", marginBottom: 20 }}>À thème, plusieurs fois par trimestre. En train, en car ou en covoiturage.</p>
              <table className="tbl">
                <thead>
                  <tr><th>Date</th><th>Sortie</th><th>Transport</th><th></th></tr>
                </thead>
                <tbody>
                  {sorties.map(s => (
                    <tr key={s.id}>
                      <td style={{ whiteSpace: "nowrap" }}><Editable plain src={rowSrc('sejours', s.id, 'dates')} value={s.dates}/></td>
                      <td><Editable plain src={rowSrc('sejours', s.id, 'titre')} value={s.titre}/></td>
                      <td>{s.transport}</td>
                      <td style={{ textAlign: "right" }}>
                        {s.statut === "complet"
                          ? <span className="badge badge-full">Complet</span>
                          : <CtaButton item={s}/>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>}
          </div>
        </section>
      </main>
      <Footer/>
    </div>
  )
}
