# Portfolio de Fatima Zayani — notes pour Claude

Intro façon jeu à dialogues, en HTML/CSS/JS vanilla (pas de build). Code et
commentaires en français. Style **PC-98** : palette réduite, tramage de Bayer,
police bitmap (DotGothic16), lignes CRT, ambiance demeure éclairée à la bougie.

## Git

- On travaille sur `dev`. Fatima pousse elle-même depuis VS Code.
- `main` = site public : ne fusionner que quand elle le décide.
- Tout asset ajouté doit être crédité dans `CREDITS.md`.

## Deux versions, selon la saison

- `index.html` = version classique (servie toute l'année).
- `jeu.html` = version jeu, ouverte seulement du 24 octobre au 1er novembre
  (`js/saison.js`, date locale). Pendant ce temps, `index.html` renvoie vers
  le jeu, sauf `index.html?classique` (lien « Version rapide » du jeu).
- Hors saison : liens vers le jeu cachés (classe `saison-fermee`), et
  `jeu.html` renvoie vers `index.html`, sauf accès secret `jeu.html?halloween`.

## Parcours (version jeu)

1. Dialogues (`js/dialogues.js` : textes, thèmes, portes). Seuls des yeux
   brillants clignent dans l'arche.
2. Salle d'entrée : une seule grande porte, nom gravé et éclairé par un lustre
   (`inscription.style: "lustre"`), torches, souris. Pas de zoom.
3. Salle aux 3 portes (`js/fond-pixel.js`) : vue à la 1re personne, lampe à
   pétrole au premier plan dont la lumière suit la souris ; stèles gravées ;
   fumée au survol d'une porte. Chaque arche laisse voir sa pièce (méthode
   `apercu()` de chaque `window.PIECES`), révélée par la lampe.
4. Pièces derrière les portes (`window.PIECES`) :
   - **Projets** (`js/piece-projets.js`, données `js/projets.js`) : bureau
     ancien ; clic dessus → inventaire plein écran façon menu de jeu
     (onglets = catégories, touches Q/E ; grille, document en grand, fiche).
     Les 6 projets sont des EXEMPLES à remplacer.
   - **Qui suis-je ?** (`js/piece-whoami.js`, données `js/whoami.js`) : atelier
     avec lustre et rayon de lune. Elle peint de dos, nous entend, se retourne,
     dit une réplique (1re visite). Clic sur elle → fiche de personnage façon
     gacha : modèle 3D (`js/figurine-3d.js`, three.js r170 dans `js/vendor/`)
     qui surgit d'un cercle magique, puis panneau qui se déplie. Dans
     `js/whoami.js`, seuls nom, classe, devise et GitHub sont vrais.
   - **Contact** (`js/piece-contact.js`, données `js/contact.js`) : salon
     de la demeure, feu de cheminée animé (éclaire la pièce, crépite si le
     son est activé). Elle somnole sur le canapé, se réveille et parle ; clic
     sur elle = réplique suivante. Secrétaire → lettre (formulaire Formspree,
     ou `mailto:` si `formspree` est vide) qui se plie, se scelle et
     s'envole ; café → copie l'adresse ; cadres sur la cheminée → LinkedIn,
     GitHub, CV. Adresse, LinkedIn et CV réels ; Formspree vide (lettre par mailto:).

## Version classique

`index.html` (`css/express.css`, `js/express.js`) : le portfolio en une
page (ex-`express.html`, d'où le nom des fichiers). Lien « Version rapide »
en haut de l'intro du jeu. Refaite en octobre 2026 d'après ses références
(portfolio Andy Lin) : fond gris clair `#c9c9c7`
avec grain, police Archivo très large (Google Fonts), une seule couleur vive
en touches (corail `#ff4a3d`), rien de trop sombre, du simple.
- Structure (d'après sa maquette « Welcome page ») : une colonne de texte
  vertical (« 2026 / Portfolio / Zayani Fatima / Designer UI/UX /
  Développeuse ») qui l'accompagne pendant toute la visite, à gauche, et
  change de mots (et de couleur) selon la section (projet en cours, À
  propos, Contact). Navigation verticale, le mot roule au survol.
  Novembre 2026 : TOUT À GAUCHE et À L'HORIZONTALE (plus de texte
  vertical) : logo, dessous nom + métier, menu empilé en bas à gauche ;
  rien à droite. Au téléphone, nom et menu restent sur l'accueil (pas
  fixés). Colonne réduite à nom + métier (le reste est dans À
  propos / Contact), plus de lien fixe « Version immersive » (reste au
  pied de page). Le sommaire des projets sous le trousseau est caché, il
  n'apparaît qu'en ouvrant le dossier (ou « Projets » du menu). Fin novembre 2026, elle n'aimait ni la simple ligne de liens ni un index en grandes lettres : des fiches volantes non plus (« pas le sentiment qu'elles font partie du dossier ») : le porte-clé dossier GRANDIT en grand dossier (`.grand-dossier` : dos = dossier.webp, fiches glissées dedans, rabat avant = même image découpée en clip-path, « Projets » gaufré dessus) (dos = `dossier-dos.webp`, sans les feuilles ni l'onglet rouge de l'image) ; dedans, des INTERCALAIRES dont seuls les ONGLETS dépassent, côte à côte, avec JUSTE le nom du projet (pas d'image, son choix ; elle n'aimait pas les fiches en éventail qui dépassaient sur les côtés). Il faut TIRER une fiche vers le haut (`tirerFiche` dans js/express.js) : au-delà d'un tiers de sa hauteur elle s'envole et ouvre le projet, sinon elle redescend ; un simple clic la fait juste sursauter et allume « Tire une fiche ↑ » sous le dossier ; au clavier, Entrée ouvre. Plus de 3 projets : onglets par 3, en rangées, chaque rangée de derrière plus haute (comme un classeur ; tient jusqu'à ~9 ; essayer avec index.html?factices=6, projets fictifs). Échap, clic à côté ou porte-clé dossier : tout redescend et rapetisse vers le porte-clé.
  Un projet s'ouvre dans un volet de côté (`#projet`, novembre 2026,
  remplace la fiche en fenêtre au centre qu'elle n'aimait pas) : le dossier
  reste accroché, les autres tombent ; en haut les projets numérotés, grand
  titre, rôle/outils/apports en pointillés, « Maquettes », « Projet suivant ».
- Novembre 2026 : porte-clés refaits en style art toy MAT (vinyle, vrais
  tissus, d'après ses références Pinterest), elle avec son grain de beauté
  (signe distinctif, à garder) et la tenue jupe. Trousseau = elle (→ À propos,
  la palette est retirée), dossier (→ sommaire des projets, remplace les
  porte-clés par projet), enveloppe (Contact), CV, ordinateur `</>`
  (→ GitHub, son côté développeuse).
- Décembre 2026 : nouveau style « poupée d'art » faite main (vraie laine
  mohair, cuir, visage sculpté, photo studio ; d'après une réf. Pinterest),
  pour faire moins IA. Elle est refaite (`fatima.webp` ; l'ancienne en
  `fatima-vinyle.webp`), ainsi que l'anneau et le crochet, en laiton vieilli
  (`anneau.webp`, `crochet.webp` ; les anciens dorés brillants en
  `anneau-dore.webp`, `crochet-dore.webp` — `ANNEAU_RAYON`/`ANNEAU_TUBE` et
  le `transform`/`clip-path` du crochet dans `css/express.css` recalés sur
  les nouvelles images). Chaînes dorées remplacées par un FIL DE LAINE MOHAIR
  bordeaux comme son gilet (`FIL` dans express-trousseau.js : cœur flou + fibres
  fixes le long du fil ; il fait 3 tours serrés autour du tube de l'anneau, `dessinerTours`, sur un canevas posé devant l'anneau ; et 2 tours autour du piton de chaque porte-clé, `dessinerToursPiton`, dans un petit canevas `.breloque-tours` à l'intérieur du porte-clé) ; essayés puis refusés : cordon ciré écru, puis brun
  (« pas cohérent avec le reste »). Anneau laiton vieilli. Crochet en fer VU DE FACE (2 déc. 2026, elle
  trouvait bizarre celui de côté, gardé en `crochet-cote.webp`) : plaque
  ronde vissée, l'anneau passe devant la plaque et derrière la pointe
  (`crochet-devant.webp` = la pointe seule, par-dessus l'anneau). Son grain de beauté (au-dessus de la lèvre, à
  droite) manque sur la nouvelle image. Elle veut la retoucher pour qu'elle lui ressemble
  plus (plus tard). Le 2 déc. 2026, TOUS les porte-clés sont passés dans ce
  style (faits par elle avec Gemini, détourés rembg IS-Net : elle `me.jpg`,
  dossier feutre bordeaux `doss.jpg`, son dos vide `dossVide.jpg`, enveloppe
  lin + cachet de cire, CV papier brodé, ordinateur pâte à modeler), pitons
  en laiton vieilli inclus. `anneau: [x, y]` = haut du piton ; le rabat du
  grand dossier (`.dossier-devant img` clip-path) est recalé sur ce feutre.
  Elle CLIGNE DES YEUX (toutes les 1,5 à 4 s, parfois deux fois) : seule la
  zone des yeux de sa version yeux fermés (`eyesclose.jpg`, même cadrage que
  `me.jpg`) est découpée avec un bord fondu dans `fatima-yeux-fermes.webp`,
  posée sur l'image (`paupieres` dans js/express.js, en fractions de l'image)
  et affichée 170 ms (`cligner` dans express-trousseau.js). Une version
  mi-close est possible si le clignement paraît brusque.
  Elle PARLE si personne n'a touché un porte-clé 5 s après l'arrivée du
  trousseau (`parler` dans js/express.js) : bulle EN LIN BRODÉ : la
  sienne faite avec Gemini (`bulle.webp`, vide ; texte en HTML imprimé dans
  la toile, `mix-blend-mode: multiply`) ; la version SVG d'avant
  (`coudreBulle`, `lin.webp`) reste derrière `BULLE_TISSU = false`. À côté
  de sa tête, elle la suit, texte lettre à lettre, « Clique » ou « Touche » (téléphone), une fois
  par visite (sessionStorage `elle-a-parle`). Ensuite elle RELANCE dès que
  personne n'a rien fait depuis 15 s (`ATTENTE_RELANCE`, `RELANCES` dans
  js/express.js, chacune son tour ; textes provisoires écrits par Claude). Sa bouche s'ouvre et se ferme pendant
  l'écriture (`parle()` du trousseau) : `fatima-bouche.webp` = les lèvres
  seules de `openmouth.jpg` (Gemini y avait changé les yeux et la taille de
  la tête : image recalée sur `me.jpg` par les grains de beauté et le nez,
  échelle 1,03, +16 px ; teinte des lèvres ramenée à l'original, fente sur
  la lèvre du bas effacée), déclarée `bouche` comme `paupieres`.
- PAS DE DÉFILEMENT (novembre 2026) : tout se passe sur l'accueil.
  À propos et Contact sont des volets (`.volet`) qui s'ouvrent par-dessus
  (liens #apropos / #contact, porte-clés, menu), fermés par ✕, Échap ou
  le logo ; l'ancien pied de page est en bas du volet Contact.
- Porte-clé ordinateur → volet GitHub DE CÔTÉ (`.volet-cote`, données
  `js/github.js` : dépôts choisis, résumés provisoires ; chiffres et
  langages en direct par l'API publique GitHub). Au clic, les autres
  porte-clés se DÉCROCHENT (`decrocher()` dans express-trousseau.js) et
  tombent, le trousseau se range à gauche ; à la fermeture tout retombe
  sur le crochet (`raccrocher()`). Dès qu'un volet est ouvert (classe
  `volet-ouvert`), il ne reste que le logo : nom, métier et menu s'effacent. Mécanisme à étendre aux autres
  porte-clés si elle le valide.
- Son porte-clé → volet À propos, AU MILIEU, le trousseau s'efface (classe
  `trousseau-cache` ; elle ne voulait plus la poupée à gauche). Déc. 2026 : PLUS
  DE TEXTE À LIRE, son COIN : des choses punaisées au mur (sur le gris de
  la page : le tableau en liège a été essayé puis retiré, `tableau.webp`
  gardé) et une étagère en laiton vieilli (images/atelier/, faites par elle
  avec Gemini ; texte et punaise générés DANS l'image, plus propre que du
  texte HTML posé dessus). Punaisés : étiquette corail « En ce moment » (la seule touche
  vive, pour les recruteurs), polaroid (devise), badge TF1 et carte École 42
  (histoire) ; sur l'étagère : cahier de dessin (Design), clavier (Code),
  caméra (Motion), console (ce qui lui plaît), café. Données : `atelier`
  dans js/whoami.js (place, taille, punaise, texte = champ du fichier).
  Chaque objet est un bouton : au clic il glisse au premier plan avec une
  carte en lin cousue (`montrerObjet` / `reposerObjet` dans js/express.js ;
  Échap repose l'objet sans fermer le volet). Les objets de l'étagère
  s'attrapent (`deplacable`) : soulevés, ils penchent dans le sens du
  geste, lâchés ils retombent sur la planche avec un petit rebond et les
  voisins se poussent (`faireDeLaPlace`, jamais de chevauchement). Tailles
  à l'échelle des vrais objets (clavier le plus grand). Tout le texte reste dans la
  page, caché à l'écran (`.cache-visuel`), pour lecteurs d'écran et SEO.
  Essayés puis refusés le même jour : objets lancés partout (Matter.js,
  retiré), puis objets en breloques sur l'anneau (« ils tiennent presque
  à l'horizontale »).
- Porte-clé CV → volet CV de côté (même mécanisme que GitHub) : son CV
  en page web. Source unique `js/cv.js` (version GÉNÉRALE tirée de ses CV
  TF1, SANS téléphone : choix de Fatima), mise en page `js/cv-rendu.js` +
  `css/cv.css`, aussi utilisée par `documents/cv.html` qui sert à
  imprimer `documents/cv-fatima-zayani.pdf` (commande dans ce fichier :
  le régénérer après chaque modif de js/cv.js).
- Intro (`js/express-intro.js`, novembre 2026) : ses yeux en grand au
  milieu regardent à gauche/droite, clignent 3 fois, filent à la place du
  logo, puis le trousseau tombe. Une fois par session ; `?intro` pour la
  rejouer ; clic/touche/molette la passent.
- Accueil = un TROUSSEAU suspendu à un crochet (`js/express-trousseau.js`,
  octobre 2026, a remplacé la galerie) : elle en porte-clé au milieu, autour
  des porte-clés qui mènent chacun à une page (projet → fiche, palette → À
  propos, enveloppe → Contact, étiquette → CV). Style « art toy » en
  porcelaine brillante (joues rosées, paupières mi-closes), images générées
  par IA et détourées (rembg) dans `images/porte-cles/`. Physique Verlet :
  chaînes souples (dessinées dans un canevas), porte-clés rigides qu'on
  attrape à la souris, soulève et lance (un glisser n'ouvre pas le lien ;
  au doigt, pas de prise pour laisser défiler) ; l'anneau tourne autour du
  crochet, retenu par le poids des porte-clés. La souris qui passe les
  pousse, le défilement les secoue, et au téléphone on les secoue en secouant le téléphone (`js/express-secousse.js`, accéléromètre ; sur iPhone, bouton « Secoue ton téléphone » qui demande la permission, seul geste que Safari accepte). Le porte-clé
  d'un projet se déclare dans `js/projets-classique.js` (`porteCle`) ;
  manquent ceux de ft_transcendence (manette) et Spotflow (novembre 2026,
  a remplacé Michael Jackson, jugé trop maigre : une seule page). L'anneau et le crochet dorés sont aussi des images détourées
  (`anneau.webp`, `crochet.webp`). 2D voulue (pas de .glb) : plus léger, le
  brillant reste.
- Avant : une GALERIE DANS LE NOIR, en 3D (`js/express-galerie.js`, plus
  chargé mais gardé), choisie par elle (« plus impactant, 3D, profondeur, mouvement,
  intriguer »). La souris est une lampe torche (s'allume en grésillant) ;
  cartel de musée avec son nom à l'entrée ; ses projets accrochés comme des
  tableaux, un mur sur deux, avec plaques ; au défilement on avance de halte
  en halte (pause face à chaque tableau) jusqu'à une porte ouverte sur le
  gris de la page (« À propos »). Sommaire des projets et bouton « Voir le
  projet » en HTML (clavier, lecteurs d'écran) ; sans souris, la lampe vise
  seule. Données : `js/projets-classique.js` (ses 3 vrais projets ; textes
  encore provisoires), images dans `images/projets/` exportées de ses Figma.
  `js/projets.js` reste celui du jeu.
- Refusé aussi : la version « regard » (ses yeux en très grand, iris en
  verre, vues plein écran par projet avec clignement de paupières).
- Pistes d'accueil essayées puis REFUSÉES (octobre 2026, fichiers
  supprimés) : bulle de verre liquide qui déforme la devise (elle la
  préférait aux yeux, mais « juste une bulle ») ; devise en lettres de
  verre sur fond liquide ; prénom en lettres-ballons (2D puis 3D avec
  ficelles) ; peinture (pinceau qui peint autour des lettres, puis
  « colorier pour révéler la phrase » en corail qui sèche en noir). Autres
  pistes proposées, jamais faites : gelée, particules, tissu. Retenu de ces
  essais : un index des projets (noms en très grand, une goutte de verre
  montre l'écran au survol) lui plaisait plutôt.
- Puis « À propos » dans un panneau à coins marqués, et contact.
- En haut à gauche, ses yeux (frange arrondie, eye-liner) suivent la souris
  et clignent ; AU SURVOL SEULEMENT (pas tout seul) la carte pivote et montre « Fatima Zayani »
  (pas de monogramme « FZ » ; déc. 2026 : en Archivo large comme la colonne, plus en Cinzel). Éviter `-webkit-text-stroke` avec Cinzel.
- Abandonnés (elle n'a pas aimé) : affiche froissée, billets en diagonale,
  anamorphose, objets 3D en ouverture, anneau de cartes façon Manet,
  paquet de cartes en éventail (« effet cartes »), son nom répété en
  filigrane partout, projets en « planches » décalées sur fond gris.

## Le personnage

- Pixel art 16×32 : `js/personnage-pixel.js` (face, profil, dos, dos qui
  peint). Le dos doit rester le miroir exact de la silhouette de face (la
  figurine en voxels de secours en dépend).
- Modèle 3D : `models/fatima.glb`, version « mage-peintre » (long manteau
  bordeaux brodé d'or, corset, épaulière dorée, pinceau-bâton lumineux).
  Généré dans Figma Weave (illustration Nano Banana 2.1, puis Hunyuan 3D V3
  avec vues de face et de dos, Face Count 100000, sans PBR), textures réduites
  en JPEG (couleur 2048, normale et métal/rugosité 1024) pour passer de 34 Mo
  à 3,3 Mo. Si le modèle ne charge pas, la figurine en voxels prend le relais.
- Les sprites pixel portent la même tenue que le modèle 3D : garder les deux
  cohérents.

## En cours

Cette version armure ne lui ressemble pas assez. Une version « jupe » est
prête en images (veste courte bordeaux brodée d'or, débardeur noir, collier à
fleur noire, ceinture à deux fioles ambrées, longue jupe noire à ourlet doré,
bottines anciennes boutonnées, pinceau doré) : `skirt 1.jpg` (face) et
`skirt 2.jpg` (dos). Il manque les crédits Weave pour la 3D.

Quand le `.glb` arrive :
1. Garder l'actuel sous `models/fatima-armure.glb` pour comparer.
2. Alléger le nouveau de la même façon et le mettre en `models/fatima.glb`.
3. Redessiner les sprites pixel dans la tenue jupe.

Ne plus proposer Trellis ni la démo Hugging Face de Hunyuan 3D : le visage
était raté. Hunyuan 3D V3 avec face + dos est ce qui a marché.

## Préférences connues

- Pas de lucioles. Les stèles de la salle aux 3 portes restent petites et
  grises. Le nom d'entrée reste vraiment doré.
- Les licences des assets ont été tranchées par elle : ne pas relancer le sujet.
- Tester avec un serveur local (la 3D ne marche pas en `file://`).
