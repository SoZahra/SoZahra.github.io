/*
 * Pièce « whoami » : l'atelier. Elle peint à son chevalet, nous entend
 * entrer, se retourne et dit une seule réplique. En cliquant sur elle, elle
 * apparaît en grand en 3D (tour complet), puis sa fiche de personnage se
 * déplie à côté, façon jeu (niveau, attributs, compétences, histoire…).
 * Dessin et interactions : js/piece-whoami.js et js/figurine-3d.js.
 *
 * Champs :
 *   replique    : ce qu'elle dit en se retournant (une seule fois par visite)
 *   consigne    : affichée ensuite en haut de l'écran
 *   nom, classe : en-tête de la fiche
 *   rang, etoiles : « rareté » du personnage, comme dans un jeu gacha
 *   niveau, exp : niveau et barre d'expérience [actuelle, suivante]
 *   devise      : petite phrase sous le nom
 *   attributs   : [{ libelle, valeur }] (valeur sur 100 → barre)
 *   competences : mots-clés (outils, langages…)
 *   histoire    : paragraphes (tableau de chaînes)
 *   quetes      : parcours [{ annee, titre, lieu }]
 *   liens       : [{ libelle, url }]
 *   tenues      : skins du modèle 3D, la 1re est celle par défaut
 *                 [{ nom, modele, vignette, yeuxFermes?, buste? }]
 *                 yeuxFermes : texture aux paupières fermées (clignement)
 *                 buste      : true si le modèle s'arrête au buste (cadrage)
 *   fond        : (facultatif) image de fond de la fiche, ex. "images/fond.jpg" ;
 *                 sans elle, c'est l'atelier, flouté, qu'on voit derrière
 *
 * ⚠ Seuls le nom, la classe, la devise et le lien GitHub sont vrais : le
 *   reste (marqué « Exemple ») est à remplacer par tes informations.
 */
window.WHOAMI = {
  replique: "Ah, vous voilà ! J'ai bien cru entendre quelqu'un entrer dans la demeure.",
  consigne: "Clique sur elle.",
  consigneTactile: "Touche-la.",
  etiquette: "Fatima",

  nom: "Fatima Zayani",
  classe: "Designer UI/UX · Développeuse",
  rang: "SSR",
  etoiles: 5,
  niveau: 27,
  exp: [4200, 5000],
  devise: "Je dessine des interfaces… et je les code aussi.",

  attributs: [
    { libelle: "Design d'interface", valeur: 92 },
    { libelle: "Expérience utilisateur", valeur: 88 },
    { libelle: "Front-end", valeur: 85 },
    { libelle: "Back-end", valeur: 64 },
    { libelle: "Café", valeur: 42 },
  ],

  competences: ["Figma", "HTML", "CSS", "JavaScript", "React", "Accessibilité", "Prototypage", "Pixel art"],

  // ⚠ Brouillon (novembre 2026), écrit d'après son CV : à corriger par elle
  histoire: [
    "J'ai commencé par l'image : un BTS Design Graphique, un Master en direction artistique, puis TF1, où j'étais chargée de communication. Je trouvais les sujets des vidéos, j'écrivais les scripts, je tournais, puis je faisais le montage et la post-production.",
    "En 2024, je suis entrée à l'École 42 pour passer de l'autre côté de l'écran. Aujourd'hui, je dessine dans Figma et je développe ce que j'ai dessiné, en faisant attention à ce que la personne ressent en l'utilisant.",
    "Ce qui me plaît : les interfaces qui ont du caractère, les petites animations qui donnent vie à une page (comme ce trousseau), et les projets où le design et le code se parlent.",
  ],

  // version classique (volet À propos) : ce qu'elle fait, et ce qu'elle cherche
  faire: [
    { titre: "Design", texte: "Interfaces, identité visuelle, prototypes dans Figma." },
    { titre: "Code", texte: "Sites et applications web, du front au back." },
    { titre: "Motion", texte: "Animation, vidéo, interactions qui donnent vie à une page." },
  ],
  enCeMoment: "Je cherche un CDI, un stage ou une alternance qui mène à un CDI, dès que possible.",

  // version classique, volet À propos : son coin, un tableau en liège et
  // une étagère en laiton (images/atelier/). Chaque objet porte une partie
  // d'elle ; au clic, il vient en grand avec son texte (js/express.js).
  //   ou      : "tableau" (punaisé) ou "etagere" (posé dessus)
  //   x, y    : centre, en % du tableau (y : tableau seulement) ; sur
  //             l'étagère, x = centre en % de sa largeur
  //   h       : hauteur, en % du tableau, ou de la scène pour l'étagère
  //   r       : inclinaison (degrés) ; punaise : où elle est plantée (fractions de l'image)
  //   mot     : (facultatif) écrit par-dessus [texte, x %, y %, taille en % de la scène]
  //   sur, titre : en tête de la carte ; texte : son texte, ou le nom d'un
  //             champ de ce fichier ("enCeMoment", "histoire.0", "faire.1"…)
  atelier: [
    // tailles à l'échelle, d'après les vraies (étagère ~1,1 m : clavier
    // 29 cm, caméra 20, console 15, tasse 12, carnet 11 ; au mur, un peu plus
    // grand pour qu'on les lise : polaroid 8,8 cm, carte 8,6, badge 7)
    // (étiquette, polaroid, badge, carte : texte et punaise sont dans l'image, faits par Gemini)
    { src: "images/atelier/etiquette.webp", ou: "tableau", x: 24.5, y: 33, h: 26, r: -5, accent: true,
      sur: "En ce moment", titre: "Je cherche mon prochain poste", texte: "enCeMoment" },
    { src: "images/atelier/polaroid.webp", ou: "tableau", x: 41, y: 37, h: 24.7, r: 3,
      sur: "Qui je suis", titre: "Fatima Zayani", texte: "devise", sous: "classe" },
    { src: "images/atelier/badge.webp", ou: "tableau", x: 55.5, y: 32, h: 24, r: -3,
      sur: "Avant", titre: "Chargée de communication", texte: "histoire.0" },
    { src: "images/atelier/carte.webp", ou: "tableau", x: 70, y: 38, h: 19, r: 4,
      sur: "Depuis 2024", titre: "Le code", texte: "histoire.1" },
    { src: "images/atelier/dessin.webp", ou: "etagere", x: 11, h: 15.4,
      sur: "Ce que je fais", titre: "Design", texte: "faire.0" },
    { src: "images/atelier/clavier.webp", ou: "etagere", x: 31.3, h: 13.8,
      sur: "Ce que je fais", titre: "Code", texte: "faire.1" },
    { src: "images/atelier/camera.webp", ou: "etagere", x: 55.4, h: 17.8,
      sur: "Ce que je fais", titre: "Motion", texte: "faire.2" },
    { src: "images/atelier/console.webp", ou: "etagere", x: 73.6, h: 10,
      sur: "Ce qui me plaît", titre: "Du caractère", texte: "histoire.2" },
    { src: "images/atelier/cafe.webp", ou: "etagere", x: 88.4, h: 10,
      sur: "Le carburant", titre: "Café", texte: "Toujours un verre à côté du clavier." },
  ],

  quetes: [
    { annee: "2025", titre: "Exemple — Poste ou mission", lieu: "Entreprise" },
    { annee: "2023", titre: "Exemple — Diplôme", lieu: "École" },
    { annee: "2021", titre: "Exemple — Premier projet", lieu: "Ville" },
  ],

  liens: [
    { libelle: "GitHub", url: "https://github.com/SoZahra" },
  ],

  tenues: [
    {
      nom: "Mage-peintre",
      modele: "models/fatima.glb",
      yeuxFermes: "models/fatima-yeux-fermes.jpg",
      vignette: "images/tenues/peintre.jpg",
      buste: true,
    },
    {
      nom: "Armure",
      modele: "models/fatima-armure.glb",
      vignette: "images/tenues/armure.jpg",
    },
    {
      nom: "Veste brodée",
      modele: "models/fatima-buste.glb",
      vignette: "images/tenues/veste.jpg",
      buste: true,
    },
    {
      nom: "Veste simple",
      modele: "models/fatima-simple.glb",
      vignette: "images/tenues/simple.jpg",
      buste: true,
    },
  ],
};
