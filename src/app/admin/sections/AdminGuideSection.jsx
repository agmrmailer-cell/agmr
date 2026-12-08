import Icon from '@/components/ui/Icon'
import HelpTip from '@/components/ui/HelpTip'

export default function AdminGuideSection() {
  return (
    <div style={{ maxWidth: 860 }}>

      <div className="admin-head">
        <div>
          <h1>Guide d'utilisation <HelpTip text="Ce guide explique comment utiliser chaque section du back-office. Lisez-le une première fois pour vous familiariser avec l'outil. Vous pouvez y revenir à tout moment." position="right" /></h1>
          <p className="muted" style={{ margin: 0 }}>Back-office AGMR · Saison 2025-2026</p>
        </div>
      </div>

      {/* Intro */}
      <div style={{ background: 'var(--green-tint)', border: '1px solid var(--green-soft)', borderRadius: 'var(--r-md)', padding: '18px 22px', marginBottom: 32, fontSize: '0.95rem', color: 'var(--ink-soft)', lineHeight: 1.6 }}>
        Ce back-office vous permet de gérer l'ensemble du contenu du site AGMR sans aucune compétence technique.
        Toutes les modifications sont enregistrées en temps réel et visibles immédiatement sur le site public.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        <GuideBlock
          icon={<Icon name="edit" size={18}/>}
          title="Modifier le site directement"
          section="Menu → Modifier le site"
          items={[
            ["Textes", "Le site s'ouvre en mode édition : les textes modifiables sont encadrés en orange. Cliquez sur un titre pour le corriger (Entrée pour valider), ou sur un paragraphe pour ouvrir l'éditeur (gras, listes, liens…) puis « Enregistrer »."],
            ["Images", "Cliquez sur « Changer l'image » posé sur une photo, choisissez un fichier, recadrez, validez."],
            ["Blocs", "Survolez un bloc : une barre permet de le déplacer (attrapez la poignée ⠿ et glissez le bloc à sa nouvelle place, ou utilisez ↑ ↓), de le masquer ou de le supprimer. Un bloc masqué reste visible (grisé) pour vous seul."],
            ["Comité & animateurs", "Sur la page Comité directeur : cliquez sur un nom, un rôle ou une activité pour le modifier, et sur « Ajouter une image » pour la photo. Survolez une carte pour la déplacer (poignée ⠿, y compris vers un autre groupe ou une autre activité), changer son groupe ou son activité dans le menu, ou la supprimer (✕). La tuile « + Ajouter » crée une nouvelle fiche. Dans le back-office, glissez une fiche par sa poignée ⠿ (à gauche) ou utilisez les flèches ↑ ↓ pour changer l'ordre."],
            ["Revenir en arrière", "Le bouton « ↶ Annuler » de la barre du haut (ou Ctrl+Z / Cmd+Z) défait la dernière modification : texte, image, déplacement, masquage ou suppression d'un bloc. Vous pouvez annuler plusieurs fois de suite, tant que l'onglet reste ouvert."],
            ["Terminer", "Cliquez sur « Quitter le mode édition » en haut de la page."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="home" size={18}/>}
          title="Page principale"
          section="Pages du site → Page d'accueil"
          items={[
            ["Grande photo d'accueil (bannière d'accueil)", "Modifiez le titre, le sous-titre, les boutons d'action et la photo de fond (16:9, minimum 1920×1080 px). Le curseur « Voile vert » règle l'opacité du dégradé vert posé sur la photo : 0 % = photo seule, 100 % = fond vert plein. Il existe aussi en mode édition, sur la bannière."],
            ["Blocs d'activités", "Activez ou désactivez chaque activité (Gym, Rando, Nordique), modifiez les textes et les photos."],
            ["Manifesto", "La section 'Notre philosophie' — modifiez le texte et la citation mise en avant."],
            ["Bandeau « Rejoignez-nous »", "Le bandeau rouge en bas de page avec le bouton d'inscription."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="calendar" size={18}/>}
          title="Planning Gym"
          section="Plannings → Cours de gym"
          items={[
            ["Ajouter un créneau", "Cliquez sur « Ajouter un créneau ». Renseignez le jour, l'horaire, la discipline, l'animateur et la salle."],
            ["Récurrence", "Par défaut : toutes les semaines. Vous pouvez définir 1 semaine sur 2, le Nᵉ lundi du mois, etc. — identique à Google Agenda."],
            ["Marquer complet / Activer", "Utilisez le switch Actif pour masquer un cours, ou cochez Complet pour bloquer les inscriptions."],
            ["Filtres", "Filtrez par jour (chips en haut) et par discipline (menu déroulant multi-sélection). La recherche est disponible dans le menu discipline."],
            ["Export PDF", "Le bouton « Exporter PDF » génère un planning imprimable selon les filtres actifs."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="sun" size={18}/>}
          title="Vacances scolaires"
          section="Plannings → Vacances scolaires"
          items={[
            ["Ajouter une période", "Renseignez le nom, les dates de début/fin et la zone scolaire (C par défaut pour Rambouillet)."],
            ["Effet sur le planning", "Les jours de vacances sont automatiquement grisés sur le planning gym public — aucun cours ne s'affiche pendant ces périodes."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="mountain" size={18}/>}
          title="Planning Randonnée"
          section="Plannings → Planning rando"
          items={[
            ["Publier un planning", "Cliquez sur « Ajouter / modifier un planning », collez le lien du document (Google Docs, Sheets…), donnez-lui un titre et cochez la zone « Planning rando (mot de passe) »."],
            ["Accès réservé", "La page Planning Rando n'est visible qu'avec le mot de passe adhérents (le même que l'espace adhérents), pour des raisons de sécurité."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="file" size={18}/>}
          title="Actualités"
          section="Actualités → Annonces"
          items={[
            ["Créer un article", "Choisissez la catégorie (Gym, Rando, Asso…), la date, rédigez le titre et le contenu."],
            ["Image d'illustration", "Cliquez sur « Choisir et recadrer ». Une fenêtre s'ouvre : déplacez l'image pour cadrer, ajustez le zoom et l'inclinaison, choisissez le ratio. Le format 16:9 est recommandé car l'image de l'article le plus récent s'affiche en grand sur la page d'accueil."],
            ["Publication", "L'article est immédiatement visible sur le site après enregistrement."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="pin" size={18}/>}
          title="Séjours & sorties"
          section="Actualités → Séjours & sorties"
          items={[
            ["Créer un séjour", "Renseignez le titre, les dates (texte libre), le transport et une description. Ajoutez une photo ou choisissez une couleur de carte."],
            ["Sorties à la journée", "Cliquez sur « Nouvelle sortie » : nom, date et transport. Elles s'affichent dans le tableau « Sorties à la journée » ; une sortie « Terminé » n'est plus affichée."],
            ["Bouton d'inscription", "Dans chaque fiche, choisissez où mène le bouton : la page S'inscrire, la page Contact, une autre adresse (Mon Club, formulaire en ligne, bulletin PDF…) ou aucun bouton. Vous pouvez aussi changer son texte. Par défaut il est « Réservé aux adhérents » : le visiteur doit saisir le mot de passe adhérents, et l'adresse du bouton reste invisible pour les autres."],
            ["Documents", "Dans la fiche, « Ajouter un document » : un titre, puis le PDF (ou l'adresse d'un document en ligne). Cochez « Réservé aux adhérents » pour un document qui ne doit s'ouvrir qu'avec le mot de passe adhérents (bulletin d'inscription, liste des participants…)."],
            ["Statuts", "Ouverte : inscriptions possibles, le bouton s'affiche. Complet : le badge « Complet » remplace le bouton. Terminé : un séjour reste visible sans bouton, une sortie disparaît."],
            ["Actions rapides", "Les boutons Complet / Rouvrir / Terminer sont disponibles directement sur chaque ligne du tableau."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="image" size={18}/>}
          title="Galerie photos"
          section="Photos"
          items={[
            ["Albums", "Les photos sont organisées par albums. Cliquez sur un album pour l'ouvrir. Vous pouvez renommer ou supprimer un album entier."],
            ["Uploader des photos", "Sélectionnez un album existant ou créez-en un nouveau, puis cliquez « Choisir des photos ». Les images sont automatiquement converties en WebP et stockées sur Cloudinary."],
            ["Suppression multiple", "Cliquez sur « ☑ Sélectionner » pour passer en mode sélection, cochez les photos à supprimer, puis confirmez."],
            ["Vue publique", "Les visiteurs voient les albums sous forme de cartes, peuvent ouvrir chaque photo en plein écran (lightbox) et télécharger les photos en JPG."],
          ]}
        />

        <GuideBlock
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M14.5 9a3.5 3.5 0 0 0-5 0v6a3.5 3.5 0 0 0 5 0M9 12h5"/>
            </svg>
          }
          title="Tarifs"
          section="Association → Tarifs"
          items={[
            ["Modifier un tarif", "Cliquez directement dans le champ « Tarif » ou « Note », saisissez la valeur (ex : 32 €) et appuyez sur Entrée. Un ✓ vert confirme l'enregistrement."],
            ["Ajouter / Supprimer une ligne", "Le bouton « + Ajouter une ligne » en bas de chaque tableau crée une nouvelle entrée. La poubelle ☁ à droite de chaque ligne la supprime."],
            ["Message global", "Le champ en bas de page affiche un message sous les tableaux (ex : date du Forum des Associations)."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="file" size={18}/>}
          title="Assemblée Générale"
          section="Association → Assemblée générale"
          items={[
            ["Saisons", "Les documents sont classés par saison. Avec « Ajouter un document », choisissez la saison dans la liste (précédente, en cours, suivante) ou « Autre saison… » pour en saisir une autre."],
            ["Uploader un PDF", "Dans le formulaire d'ajout/édition, cliquez « Uploader un PDF » pour envoyer le fichier directement depuis votre ordinateur. Le fichier est stocké sur Supabase et un lien permanent est généré."],
            ["Ordre d'affichage", "Le champ « Ordre » détermine la position du document dans la liste (1 = en premier)."],
          ]}
        />

        <GuideBlock
          icon={<Icon name="lock" size={18}/>}
          title="Gestion des accès"
          section="Réglages & aide → Gestion des accès"
          items={[
            ["Rôles", "Super Admin : accès complet à tout le back-office. Admin : accès limité aux sections cochées."],
            ["Créer un compte", "Cliquez sur « Ajouter un admin ». Renseignez l'email, le nom, le rôle et les permissions. Un mot de passe temporaire est généré automatiquement — cliquez « ↺ Générer » pour en créer un nouveau, « ⎘ Copier » pour le copier, puis communiquez-le à la personne."],
            ["Connexion", "La personne se connecte directement sur /admin avec l'email et le mot de passe temporaire. Aucun email n'est envoyé automatiquement."],
            ["Réinitialiser un mot de passe", "Cliquez sur le bouton « 🔒 Mot de passe » à droite de l'administrateur concerné (sauf les super admins). Saisissez et confirmez le nouveau mot de passe (8 caractères minimum)."],
            ["Révoquer un accès", "Cliquez sur l'icône corbeille sur la ligne de l'administrateur concerné."],
          ]}
        />

        {/* Conseils généraux */}
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
          <div style={{ background: 'var(--green)', padding: '14px 20px' }}>
            <h3 style={{ color: '#fff', fontFamily: 'var(--sans)', fontSize: '1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="sun" size={16}/> Conseils généraux
            </h3>
          </div>
          <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              ["Enregistrement automatique", "La plupart des champs s'enregistrent au clic en dehors ou à la pression d'Entrée. Un ✓ vert confirme la sauvegarde."],
              ["Lien « Voir la page »", "Chaque section propose un lien pour ouvrir directement la page publique correspondante et vérifier le résultat."],
              ["Images", "Privilégiez les photos en format paysage (16:9) pour le hero et les actualités, 4:3 pour les séjours. Le back-office convertit automatiquement vos images en WebP pour optimiser les performances du site."],
              ["En cas de problème", "Contactez l'administrateur technique. Aucune action dans ce back-office n'est irréversible sans confirmation préalable."],
            ].map(([titre, texte]) => (
              <div key={titre} style={{ display: 'flex', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--line-soft)' }}>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--ink)', minWidth: 200, flexShrink: 0 }}>{titre}</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-soft)', lineHeight: 1.55 }}>{texte}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

function GuideBlock({ icon, title, section, items }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--line)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
      {/* En-tête */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-soft)', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--green-tint)', border: '1px solid var(--green-soft)', display: 'grid', placeItems: 'center', color: 'var(--green)', flexShrink: 0 }}>
          {icon}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--ink)' }}>{title}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ink-mute)', marginTop: 2, letterSpacing: '0.04em' }}>
            Menu : {section}
          </div>
        </div>
      </div>
      {/* Contenu */}
      <div style={{ padding: '4px 0' }}>
        {items.map(([titre, texte]) => (
          <div key={titre} style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '8px 16px', padding: '12px 20px', borderBottom: '1px solid var(--line-soft)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink-soft)', paddingTop: 1 }}>{titre}</div>
            <div style={{ fontSize: '0.88rem', color: 'var(--ink-mute)', lineHeight: 1.6 }}>{texte}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
