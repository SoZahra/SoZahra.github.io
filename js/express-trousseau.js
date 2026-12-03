/*
 * Le trousseau de l'accueil (version classique, index.html) : un anneau
 * suspendu à un crochet, ses porte-clés accrochés autour par des chaînes
 * (images détourées, images/porte-cles/).
 *
 * Physique par positions (Verlet) : chaque chaîne est une file de maillons
 * qui ne peuvent pas s'écarter (mais peuvent se tasser : elle est souple),
 * chaque porte-clé un corps rigide (deux points : son œillet et son milieu),
 * l'anneau tourne autour du crochet et suit ce qui tire sur ses chaînes.
 * À la souris, on attrape un porte-clé, on le soulève, on le lance ; la
 * souris qui passe les pousse, le défilement les secoue, un petit courant
 * d'air les garde vivants. Les chaînes sont dessinées dans un canevas, le
 * reste est en DOM.
 *
 * breloques : [{ src, alt, ratio (largeur / hauteur de l'image), hauteur et
 *   chaine (en unités : 1 u = 1 % de la hauteur de la scène), anneau : [fx, fy]
 *   = où passe la chaîne dans l'image (fractions), penche (facultatif : son
 *   angle au repos, en rad, vers l'extérieur), lien ou clic, etiquette }]
 *   La première pend au milieu, les suivantes alternent gauche / droite.
 */
const G = 2600;           // pesanteur, en px/s²
const H = 1 / 180;        // pas de temps de la simulation (s)
const ITERATIONS = 8;     // passes sur les contraintes, par pas
const AMORTI = 0.994;     // frottement de l'air, par pas
const AMORTI_ANNEAU = 0.992;
const PAS = 0.7;          // écart entre deux attaches sur l'anneau (rad)
const ECARTEMENT = 0.5;   // les porte-clés se repoussent : ils pendent en éventail,
const PENCHE_MAX = 0.75;  // d'autant plus qu'ils sont loin du milieu (rad)
const MAILLON = 1.2;      // longueur d'un segment de chaîne simulé (u)
const POIDS_OBJET = 0.2;  // inverse de la masse d'un porte-clé moyen (un maillon : 1)
const POIDS_ANNEAU = 0.1; // inverse de la masse de l'anneau, vu d'un point d'attache
const MAIN = 0.25;        // souplesse de la main qui tient un porte-clé (1 : collé à la souris)
const ELAN = 0.4;         // part de l'élan gardée au lâcher
const VITESSE_LACHER = 700; // vitesse maximale au lâcher (px/s)
const FROLE = 0.03;       // part de la vitesse de la souris donnée au porte-clé qu'elle frôle
const FROLE_MAX = 110;    // poussée maximale au frôlement (px/s)
const ACCELERE = 1.7;     // pendant la chute, la pesanteur est plus forte (tombe plus vite)
const REBOND = 0.18;       // à l'arrivée sur le crochet, l'anneau rebondit un peu (part de sa vitesse)
const DEFILE = 0.03;      // part de la vitesse du défilement donnée aux porte-clés
const DEFILE_MAX = 60;    // poussée maximale au défilement (px/s)
const SECOUE = 28;        // poussée par m/s² quand on secoue le téléphone (px/s)
const SECOUE_MAX = 650;   // poussée maximale d'une secousse (px/s)
const PHI_MAX = 1.3;      // l'anneau peut tourner jusque-là autour du crochet (rad)
// images/porte-cles/anneau.webp : rayon du milieu du tube, et épaisseur du tube,
// en fraction de la largeur de l'image (le centre est au milieu de l'image)
const ANNEAU_RAYON = 187 / 418, ANNEAU_TUBE = 40 / 418;

export function creerTrousseau(scene, { breloques, reduit, auSurvol, tomber, enAttente }) {
  // enAttente : tout est placé au-dessus de la scène, immobile, jusqu'à
  // lacher() (l'intro de js/express-intro.js se joue pendant ce temps)
  let gele = Boolean(enAttente && !reduit);
  const crochets = scene.querySelectorAll(".trousseau-crochet");
  const toile = document.createElement("canvas");
  toile.className = "trousseau-chaines";
  toile.setAttribute("aria-hidden", "true");
  const ctx = toile.getContext("2d");
  // les tours de fil autour de l'anneau passent DEVANT le métal : autre canevas
  const toileTours = document.createElement("canvas");
  toileTours.className = "trousseau-tours";
  toileTours.setAttribute("aria-hidden", "true");
  const ctxTours = toileTours.getContext("2d");
  const liste = document.createElement("ul");
  liste.className = "breloques";
  const anneau = document.createElement("div");
  anneau.className = "trousseau-anneau";
  const imgAnneau = document.createElement("img");
  Object.assign(imgAnneau, { className: "anneau-metal", src: "images/porte-cles/anneau.webp", alt: "", draggable: false });
  anneau.append(imgAnneau);
  scene.append(toile, liste, anneau, toileTours);

  // l'anneau : un pendule autour du crochet (angle et angle au pas d'avant)
  const A = { phi: 0, ophi: 0 };
  // la chute de la première visite : l'anneau tombe d'en haut sur le crochet
  // (y : sa hauteur au-dessus du crochet, négative ; vy : sa vitesse)
  let chute = null;

  /* ---------- Les porte-clés ---------- */
  const items = breloques.map((b, i) => {
    const cote = i === 0 ? 0 : (i % 2 ? -1 : 1);
    const rang = Math.ceil(i / 2);
    const alpha = cote * rang * PAS;
    const li = document.createElement("li");
    li.className = "breloque";
    li.style.zIndex = String(20 - i);
    let objet;
    if (b.lien) {
      objet = document.createElement("a");
      objet.href = b.lien;
      if (b.telecharger) objet.setAttribute("download", "");
      else if (b.externe) { objet.target = "_blank"; objet.rel = "noopener"; }
    } else if (b.clic) {
      objet = document.createElement("button");
      objet.type = "button";
    } else {
      objet = document.createElement("span"); // décoratif : on peut juste le faire tinter
      objet.setAttribute("aria-hidden", "true");
    }
    objet.className = "breloque-objet";
    objet.draggable = false;
    if (b.etiquette) objet.setAttribute("aria-label", b.etiquette);
    const img = document.createElement("img");
    Object.assign(img, { src: b.src, alt: "", decoding: "async", draggable: false });
    // les tours de fil autour de son piton : dans le porte-clé, ils tournent avec lui
    const tours = document.createElement("canvas");
    tours.className = "breloque-tours";
    tours.setAttribute("aria-hidden", "true");
    objet.append(img, tours);
    // ses yeux fermés : juste la zone des yeux, posée sur l'image (b.paupieres,
    // en fractions de l'image), qu'on fait apparaître le temps d'un clignement
    if (b.paupieres) {
      const p = b.paupieres, yeux = document.createElement("img");
      Object.assign(yeux, { src: p.src, alt: "", className: "breloque-paupieres", decoding: "async", draggable: false });
      Object.assign(yeux.style, { left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%`, height: `${p.h * 100}%`,
        transformOrigin: `${((0.5 - p.x) / p.w) * 100}% ${(-p.y / p.h) * 100}%` }); // = haut-milieu du porte-clé
      objet.append(yeux);
      if (!reduit) cligner(yeux);
    }
    // sa bouche ouverte, pareil (quand elle parle)
    let bouche = null;
    if (b.bouche) {
      const p = b.bouche;
      bouche = document.createElement("img");
      Object.assign(bouche, { src: p.src, alt: "", className: "breloque-paupieres breloque-bouche", decoding: "async", draggable: false });
      Object.assign(bouche.style, { left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.w * 100}%`, height: `${p.h * 100}%`,
        transformOrigin: `${((0.5 - p.x) / p.w) * 100}% ${(-p.y / p.h) * 100}%` });
      objet.append(bouche);
    }
    li.append(objet);
    liste.append(li);

    const it = {
      b, li, objet, tours, bouche, parole: 0, alpha, alpha0: alpha, alphaCible: alpha, i, libre: false, parti: false,
      repos: Math.sign(alpha) * (b.penche ?? Math.min(Math.abs(alpha) * ECARTEMENT, PENCHE_MAX)),
      pts: [], L: 1, c: 1, w: 1, h: 1, dAB: 1, angleRepos: 0, sansClic: false,
    };
    // après un glisser, le clic qui suit ne compte pas (enregistré avant les autres)
    objet.addEventListener("click", (e) => {
      if (!it.sansClic) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    });
    if (b.clic) objet.addEventListener("click", b.clic);
    const survol = () => { auSurvol && auSurvol(i); };
    const quitte = () => { auSurvol && auSurvol(-1); };
    objet.addEventListener("pointerenter", survol);
    objet.addEventListener("focus", survol);
    objet.addEventListener("pointerleave", quitte);
    objet.addEventListener("blur", quitte);
    objet.addEventListener("click", () => {
      lancer(it, (Math.random() < 0.5 ? -1 : 1) * 900, -300);
      A.ophi -= (Math.random() - 0.5) * 0.6 * H;
    });
    objet.addEventListener("pointerdown", (e) => attraper(it, e));
    return it;
  });
  const point = (x, y, w) => ({ x, y, ox: x, oy: y, w });

  // un clignement de temps en temps (toutes les 1,5 à 4 s), parfois double
  function cligner(yeux) {
    const fois = () => yeux.animate(
      [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
      { duration: 170, easing: "ease-in-out" }
    ).finished;
    const suivant = () => setTimeout(async () => {
      if (!document.hidden) {
        await fois();
        if (Math.random() < 0.2) { await new Promise((r) => setTimeout(r, 120)); await fois(); }
      }
      suivant();
    }, 1500 + Math.random() * 2500);
    suivant();
  }
  const oeillet = (it) => it.pts[it.pts.length - 2];
  const milieu = (it) => it.pts[it.pts.length - 1];

  /* ---------- Mesures ---------- */
  let u = 1, R = 10, hx = 0, hy = 0, W = 0, Hs = 0;
  function mesurer() {
    W = scene.clientWidth; Hs = scene.clientHeight;
    u = Math.min(Hs / 100, W / (W < 760 ? 80 : 68)); // sur téléphone, de la place pour la colonne et le menu
    R = 7.5 * u;
    hx = W / 2;
    // le trousseau (environ 75 u du crochet aux pieds) est centré dans la scène
    // (au téléphone, un peu plus bas : moins collé au nom et au métier)
    hy = Math.max(15 * u, (Hs - 75 * u) / 2) + (W < 760 ? 8 * u : 0);
    // l'anneau, en image : le milieu de son tube passe par (0, 0) en haut
    const taille = R / ANNEAU_RAYON;
    Object.assign(imgAnneau.style, { left: `${-taille / 2}px`, top: `${R - taille / 2}px`, width: `${taille}px` });
    // le tube de l'anneau repose dans le creux du crochet (son repère est en CSS)
    crochets.forEach((c) => Object.assign(c.style, { left: `${hx}px`, top: `${hy + 0.3 * ANNEAU_TUBE * taille}px` }));
    crochets.forEach((c) => c.style.setProperty("--u", `${u}px`));
    anneau.style.setProperty("--u", `${u}px`);
    liste.style.setProperty("--u", `${u}px`);
    const dpr = Math.min(2, devicePixelRatio || 1);
    [toile, toileTours].forEach((t) => { t.width = Math.round(W * dpr); t.height = Math.round(Hs * dpr); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctxTours.setTransform(dpr, 0, 0, dpr, 0, 0);

    // chaque porte-clé repart d'aplomb, dans la direction où il penche au repos
    A.phi = A.ophi = 0;
    items.forEach((it) => {
      const [fx, fy] = it.b.anneau;
      it.h = it.b.hauteur * u;
      it.w = it.h * it.b.ratio;
      it.c = it.b.chaine * u;
      it.masse = (it.b.hauteur * it.b.hauteur * it.b.ratio) / 400; // les gros retiennent l'anneau
      const n = Math.max(2, Math.round(it.b.chaine / MAILLON));
      it.L = it.c / n;
      // du point d'attache de l'œillet au milieu de l'image
      const dx = (0.5 - fx) * it.w, dy = (0.5 - fy) * it.h;
      it.dAB = Math.hypot(dx, dy);
      it.angleRepos = Math.atan2(dy, dx);
      it.objet.style.width = `${it.w}px`;
      it.objet.style.height = `${it.h}px`;
      dessinerToursPiton(it, dpr);
      const a = attache(it), s = Math.sin(it.repos), co = Math.cos(it.repos);
      it.pts = [];
      for (let k = 0; k <= n; k++) it.pts.push(point(a.x - s * k * it.L, a.y + co * k * it.L, k === n ? POIDS_OBJET / it.masse : 1));
      const A0 = it.pts[n];
      it.pts.push(point(A0.x - s * it.dAB, A0.y + co * it.dAB, POIDS_OBJET / it.masse));
    });
    // on laisse le tout se poser avant de l'afficher
    for (let k = 0; k < 360; k++) pas();
    items.forEach((it) => it.pts.forEach((p) => { p.ox = p.x; p.oy = p.y; }));
    A.ophi = A.phi;
  }

  // point d'attache d'un porte-clé sur l'anneau (repère de la scène)
  function attache(it) {
    const a = A.phi, dy = chute ? chute.y : 0;
    const lx = -R * Math.sin(it.alpha), ly = R + R * Math.cos(it.alpha);
    return { x: hx + lx * Math.cos(a) - ly * Math.sin(a), y: hy + dy + lx * Math.sin(a) + ly * Math.cos(a) };
  }
  // tirer sur l'anneau au point d'attache a : il tourne autour du crochet
  function tirerAnneau(a, ex, ey, part) {
    const rx = a.x - hx, ry = a.y - hy, r2 = rx * rx + ry * ry || 1;
    A.phi = Math.max(-PHI_MAX, Math.min(PHI_MAX, A.phi + (part * (rx * ey - ry * ex)) / r2));
  }

  /* ---------- Physique ---------- */
  let prise = null; // { it, t (où on le tient, de l'œillet 0 au milieu 1), x, y, x0, y0, bouge }

  function lancer(it, vx, vy) {
    if (reduit || it.parti) return;
    const p = milieu(it);
    p.ox -= vx * H;
    p.oy -= vy * H;
    reveiller();
  }

  function pas() {
    // l'anneau
    const vphi = (A.phi - A.ophi) * AMORTI_ANNEAU;
    A.ophi = A.phi;
    A.phi += vphi - (G / (R * 2.2)) * Math.sin(A.phi) * H * H;
    const g = chute ? G * ACCELERE : G;
    if (chute) {
      chute.vy += g * H;
      chute.y += chute.vy * H;
      if (chute.y >= 0) {
        // il touche le crochet : un petit rebond, puis il y reste
        if (!chute.rebondi) {
          chute.rebondi = true;
          chute.y = 0;
          chute.vy *= -REBOND;
          A.ophi -= (Math.random() < 0.5 ? -1 : 1) * 0.5 * H; // et se met à tourner
        } else chute = null;
      }
    }
    const seul = items.some((it) => it.libre);
    // le point d'attache glisse doucement le long de l'anneau vers sa cible
    // (seul, le porte-clé gardé descend en bas de l'anneau, sous le crochet)
    items.forEach((it) => { it.alpha += (it.alphaCible - it.alpha) * 0.012; });
    // les points : pesanteur, et l'éventail (chaque porte-clé est poussé
    // de côté, comme repoussé par ses voisins, sauf celui qu'on tient)
    items.forEach((it) => {
      if (it.parti) return;
      // (seul sur l'anneau, quand les autres sont décrochés : il pend droit)
      const deCote = (prise && prise.it === it) || seul ? 0 : -G * Math.tan(it.repos); // repos > 0 : vers la gauche
      it.pts.forEach((p) => {
        const vx = (p.x - p.ox) * AMORTI, vy = (p.y - p.oy) * AMORTI;
        p.ox = p.x; p.oy = p.y;
        p.x += vx + deCote * H * H;
        p.y += vy + g * H * H;
      });
    });
    for (let n = 0; n < ITERATIONS; n++) contraintes();
  }

  function contraintes() {
    // la main qui tient un porte-clé
    if (prise) {
      const it = prise.it, a = oeillet(it), m = milieu(it), t = prise.t;
      const px = a.x + (m.x - a.x) * t, py = a.y + (m.y - a.y) * t;
      // la main suit la souris avec un peu de souplesse (pas d'à-coups)
      const dx = (prise.x - px) * MAIN, dy = (prise.y - py) * MAIN, s = 1 / ((1 - t) ** 2 + t * t);
      a.x += dx * (1 - t) * s; a.y += dy * (1 - t) * s;
      m.x += dx * t * s; m.y += dy * t * s;
    }
    items.forEach((it) => {
      if (it.parti) return;
      const P = it.pts, n = P.length - 2; // P[n] : l'œillet, P[n + 1] : le milieu
      // les maillons ne s'écartent pas (mais se tassent)
      for (let k = 0; k < n; k++) {
        const p = P[k], q = P[k + 1];
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
        if (d <= it.L) continue;
        const f = (d - it.L) / d / (p.w + q.w);
        p.x += dx * f * p.w; p.y += dy * f * p.w;
        q.x -= dx * f * q.w; q.y -= dy * f * q.w;
      }
      // le porte-clé est rigide
      const o = P[n], m = P[n + 1];
      const dx = m.x - o.x, dy = m.y - o.y, d = Math.hypot(dx, dy) || 1;
      const f = (d - it.dAB) / d / 2;
      o.x += dx * f; o.y += dy * f;
      m.x -= dx * f; m.y -= dy * f;
      if (it.libre) return; // décroché : plus rien ne le retient à l'anneau
      // la chaîne entière ne s'allonge pas : chaque point reste à portée de
      // l'anneau ; ce qui tire au-delà fait tourner l'anneau, d'autant plus
      // que le porte-clé est lourd (ou tenu : la main ne cède pas)
      let a = attache(it);
      const tenu = prise && prise.it === it;
      for (let k = n; k >= 1; k--) {
        const p = P[k], ex = p.x - a.x, ey = p.y - a.y, e = Math.hypot(ex, ey), max = k * it.L;
        if (e <= max) continue;
        if (k === n) {
          const w = tenu ? 1 : p.w, part = POIDS_ANNEAU / (w + POIDS_ANNEAU);
          tirerAnneau(a, ex * (1 - max / e), ey * (1 - max / e), part);
          a = attache(it);
        }
        const gx = p.x - a.x, gy = p.y - a.y, g = Math.hypot(gx, gy) || 1;
        if (g > max) { p.x = a.x + (gx * max) / g; p.y = a.y + (gy * max) / g; }
      }
      // le premier maillon est accroché à l'anneau
      P[0].x = a.x; P[0].y = a.y;
    });
  }

  /* ---------- Dessin ---------- */
  function dessiner() {
    anneau.style.transform = `translate(${hx}px, ${hy + (chute ? chute.y : 0)}px) rotate(${A.phi}rad)`;
    ctx.clearRect(0, 0, W, Hs);
    ctxTours.clearRect(0, 0, W, Hs);
    items.forEach((it) => {
      if (it.parti) return;
      const o = oeillet(it), m = milieu(it);
      const rot = Math.atan2(m.y - o.y, m.x - o.x) - it.angleRepos;
      const [fx, fy] = it.b.anneau;
      it.objet.style.transform = `translate(${o.x}px, ${o.y}px) rotate(${rot}rad) translate(${-fx * it.w}px, ${-fy * it.h}px)`;
      dessinerChaine(it.pts.slice(0, -1));
      if (!it.libre) dessinerTours(it);
    });
  }

  // le fil ne sort pas de nulle part : il fait quelques tours serrés autour
  // du tube de l'anneau, là où il s'accroche, puis descend
  const TOURS = 3;
  function dessinerTours(it) {
    const a = attache(it), dy = chute ? chute.y : 0;
    // centre de l'anneau, puis directions radiale (vers l'extérieur) et tangente
    const cx = hx - R * Math.sin(A.phi), cy = hy + dy + R * Math.cos(A.phi);
    const rx = (a.x - cx) / R, ry = (a.y - cy) / R;
    const demi = (0.5 * ANNEAU_TUBE * R) / ANNEAU_RAYON; // demi-épaisseur du tube
    enrouler(ctxTours, a, rx, ry, demi, TOURS, 1000 * (it.i + 1));
  }

  // pareil en bas du fil, autour du piton vissé en haut du porte-clé (2 tours,
  // le piton est plus fin). Repère du porte-clé : le haut du piton est
  // horizontal, son milieu au point d'attache (b.anneau), le haut de l'image
  // au ras du métal, d'où la demi-épaisseur = y du point d'attache.
  const TOURS_PITON = 2;
  function dessinerToursPiton(it, dpr) {
    const [fx, fy] = it.b.anneau, t = it.tours;
    const demi = Math.max(fy * it.h, 0.25 * u);
    const lw = 4 * u, lh = demi * 2 + 2.5 * u; // un petit canevas autour du piton
    const ax = fx * it.w, ay = fy * it.h;
    Object.assign(t.style, { left: `${ax - lw / 2}px`, top: `${ay - lh / 2}px`, width: `${lw}px`, height: `${lh}px` });
    t.width = Math.round(lw * dpr); t.height = Math.round(lh * dpr);
    const c = t.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, lw, lh);
    // radiale = vers le haut (l'extérieur du piton), tangente = horizontale
    enrouler(c, { x: lw / 2, y: lh / 2 }, 0, -1, demi, TOURS_PITON, 5000 * (it.i + 1));
  }

  // n tours serrés autour d'un tube : a = milieu du tube, (rx, ry) = direction
  // radiale (vers l'extérieur), demi = demi-épaisseur du tube
  function enrouler(ctxTours, a, rx, ry, demi, n, graine) {
    const tx = -ry, ty = rx;
    const ecart = FIL.epais * u * 1.05, biais = FIL.epais * u * 0.45;
    for (let j = 0; j < n; j++) {
      const s = (j - (n - 1) / 2) * ecart;
      // chaque tour traverse le tube un peu en biais
      const P = [-1.12, -0.6, 0, 0.6, 1.12].map((f) => ({
        x: a.x + rx * f * demi + tx * (s + f * biais),
        y: a.y + ry * f * demi + ty * (s + f * biais),
      }));
      // une ombre douce sur le métal, sous le tour
      ctxTours.save();
      ctxTours.beginPath();
      ctxTours.moveTo(P[0].x + rx * 0.25 * u, P[0].y + ry * 0.25 * u);
      P.slice(1).forEach((p) => ctxTours.lineTo(p.x + rx * 0.25 * u, p.y + ry * 0.25 * u));
      ctxTours.lineCap = "round";
      ctxTours.lineWidth = FIL.epais * u * 1.3;
      ctxTours.strokeStyle = "rgba(30, 10, 5, 0.28)";
      ctxTours.filter = `blur(${0.25 * u}px)`;
      ctxTours.stroke();
      ctxTours.restore();
      dessinerChaine(P, ctxTours, graine + 97 * j);
    }
  }

  // un fil de laine mohair (décembre 2026, comme son gilet ; a remplacé la
  // chaîne dorée puis un cordon ciré, pas assez raccord) : un cœur doux,
  // un halo flou et des fibres fines qui dépassent, toujours aux mêmes
  // endroits du fil (pas de scintillement quand il bouge)
  const FIL = {
    coeur: "#6a1d2c",                         // bordeaux du gilet
    fibres: ["#4a1220", "#7e2638", "#a5465a", "#c27486"], // sombres → claires (la lumière dans le duvet)
    epais: 0.6,        // diamètre du cœur (u)
    flou: 1.1,         // duvet flou autour du cœur (u)
    pas: 0.07,         // une touffe de fibres tous les … (u)
  };

  // petit hasard stable : la même fibre reste au même endroit du fil
  const ctxChaines = ctx;
  const hasard = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function dessinerChaine(P, ctx = ctxChaines, graine = 0) {
    if (P.length < 2) return;
    const r = (FIL.epais * u) / 2;

    // le chemin, lissé (courbes passant par les milieux des segments)
    const chemin = () => {
      ctx.beginPath();
      ctx.moveTo(P[0].x, P[0].y);
      for (let k = 1; k < P.length - 1; k++) {
        const mx = (P[k].x + P[k + 1].x) / 2, my = (P[k].y + P[k + 1].y) / 2;
        ctx.quadraticCurveTo(P[k].x, P[k].y, mx, my);
      }
      const z = P[P.length - 1];
      ctx.lineTo(z.x, z.y);
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // le cœur du fil, entouré d'un duvet flou
    chemin();
    ctx.save();
    ctx.shadowColor = FIL.coeur; ctx.shadowBlur = FIL.flou * u;
    ctx.lineWidth = r * 2; ctx.strokeStyle = FIL.coeur; ctx.stroke();
    ctx.restore();

    // les fibres, rangées par teinte (un seul tracé par teinte)
    const traces = FIL.fibres.map(() => new Path2D());
    const pas = FIL.pas * u;
    let reste = 0, i = graine;
    for (let k = 0; k < P.length - 1; k++) {
      const p = P[k], q = P[k + 1];
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
      if (d < 0.01) continue;
      const tx = dx / d, ty = dy / d, nx = -ty, ny = tx;
      let s = reste;
      for (; s < d; s += pas, i++) {
        const x = p.x + tx * s, y = p.y + ty * s;
        for (let f = 0; f < 4; f++) {
          const h = i * 4 + f;
          const cote = hasard(h) < 0.5 ? 1 : -1;
          const depart = (hasard(h + 0.1) - 0.5) * r * 1.6;   // part de l'intérieur du fil
          const l = (0.18 + hasard(h + 0.2) ** 2 * 0.85) * u;  // surtout courtes, quelques longues
          const ouv = 0.25 + hasard(h + 0.3) * 1.1;           // angle par rapport au fil
          const vrille = (hasard(h + 0.6) - 0.5) * l * 0.9;   // chaque fibre ondule un peu
          const sens = hasard(h + 0.4) < 0.5 ? 1 : -1;
          const bx = x + nx * depart, by = y + ny * depart;
          const ex = bx + (nx * cote * Math.sin(ouv) + tx * sens * Math.cos(ouv)) * l;
          const ey = by + (ny * cote * Math.sin(ouv) + ty * sens * Math.cos(ouv)) * l;
          const t = traces[Math.floor(hasard(h + 0.5) * traces.length)];
          t.moveTo(bx, by);
          t.quadraticCurveTo((bx + ex) / 2 + tx * vrille, (by + ey) / 2 + ty * vrille, ex, ey);
        }
      }
      reste = s - d;
    }
    ctx.lineWidth = Math.max(0.5, 0.025 * u);
    traces.forEach((t, j) => { ctx.globalAlpha = 0.45; ctx.strokeStyle = FIL.fibres[j]; ctx.stroke(t); });
    ctx.globalAlpha = 1;
  }

  /* ---------- Gestes ---------- */
  function position(e) {
    const r = scene.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // attraper un porte-clé (à la souris : au doigt, on fait défiler la page)
  function attraper(it, e) {
    if (reduit || e.pointerType !== "mouse" || e.button !== 0) return;
    e.preventDefault();
    const { x, y } = position(e);
    const a = oeillet(it), m = milieu(it);
    const ax = m.x - a.x, ay = m.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * ax + (y - a.y) * ay) / (ax * ax + ay * ay || 1)));
    prise = { it, t, x, y, x0: x, y0: y, bouge: false };
    try { it.objet.setPointerCapture(e.pointerId); } catch (_) { /* pointeur déjà parti */ }
    it.li.classList.add("tenue");
    reveiller();
  }
  function lacher() {
    if (!prise) return;
    const it = prise.it;
    it.li.classList.remove("tenue");
    // au lâcher, il garde un peu de son élan, pas tout
    it.pts.forEach((p) => {
      let vx = (p.x - p.ox) * ELAN, vy = (p.y - p.oy) * ELAN;
      const v = Math.hypot(vx, vy), max = VITESSE_LACHER * H;
      if (v > max) { vx *= max / v; vy *= max / v; }
      p.ox = p.x - vx; p.oy = p.y - vy;
    });
    A.ophi = A.phi - (A.phi - A.ophi) * ELAN;
    if (prise.bouge) {
      it.sansClic = true;
      setTimeout(() => { it.sansClic = false; }, 0);
    }
    prise = null;
    reveiller();
  }
  items.forEach((it) => {
    it.objet.addEventListener("pointerup", lacher);
    it.objet.addEventListener("pointercancel", lacher);
    it.objet.addEventListener("lostpointercapture", lacher);
  });

  let souris = null;
  const frole = new Set(); // les porte-clés sous la souris : poussés une fois en entrant, pas à chaque mouvement
  scene.addEventListener("pointermove", (e) => {
    if (reduit || e.pointerType === "touch") return;
    const { x, y } = position(e);
    if (prise) {
      // on ne sort pas de la scène
      prise.x = Math.max(0, Math.min(W, x));
      prise.y = Math.max(0, Math.min(Hs, y));
      if (Math.hypot(x - prise.x0, y - prise.y0) > 5) prise.bouge = true;
      reveiller();
      souris = null;
      return;
    }
    const t = performance.now();
    if (souris && t > souris.t) {
      const vx = ((x - souris.x) / (t - souris.t)) * 1000;
      // la souris qui entre sur un porte-clé le pousse doucement
      items.forEach((it) => {
        const r = it.objet.getBoundingClientRect();
        const dessus = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (dessus && !frole.has(it)) lancer(it, Math.max(-FROLE_MAX, Math.min(FROLE_MAX, vx * FROLE)), 0);
        if (dessus) frole.add(it); else frole.delete(it);
      });
      // en frôlant l'anneau, on le fait tourner un peu
      const centre = { x: hx - R * Math.sin(A.phi), y: hy + R * Math.cos(A.phi) };
      const d = Math.hypot(x - centre.x, y - centre.y);
      if (Math.abs(d - R) < 2 * u) { A.ophi += vx * 0.0001 * H; reveiller(); }
    }
    souris = { x, y, t };
  }, { passive: true });
  scene.addEventListener("pointerleave", () => { souris = null; frole.clear(); });

  // le défilement : une petite poussée, proportionnelle à sa vitesse et
  // plafonnée, donnée au plus une fois toutes les 120 ms (sinon les
  // événements, très nombreux, s'additionnent et tout s'affole)
  let dernierY = scrollY, dernierT = performance.now();
  window.addEventListener("scroll", () => {
    const t = performance.now();
    if (t - dernierT < 120) return;
    const v = (scrollY - dernierY) / ((t - dernierT) / 1000); // px/s
    dernierY = scrollY; dernierT = t;
    if (reduit || scrollY > scene.offsetHeight) return;
    const f = Math.max(-DEFILE_MAX, Math.min(DEFILE_MAX, v * DEFILE));
    items.forEach((it, i) => lancer(it, f * 0.35 * (i % 2 ? -1 : 1), f));
  }, { passive: true });

  /* ---------- Boucle ----------
     Elle ne tourne que si le trousseau est à l'écran et bouge encore ; un
     courant d'air, de temps en temps, le relance. */
  let visible = true, enCours = false, avant = 0, cumul = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) reveiller(); }).observe(scene);
  function reveiller() {
    if (enCours || reduit || !visible || gele) return;
    enCours = true;
    avant = performance.now();
    cumul = 0;
    requestAnimationFrame(image);
  }
  function image(t) {
    cumul += Math.min(0.05, Math.max(0, (t - avant) / 1000));
    avant = t;
    let bouge = 0;
    while (cumul >= H) {
      pas();
      cumul -= H;
    }
    // les porte-clés décrochés qui sont sortis par le bas ne comptent plus
    items.forEach((it) => {
      if (it.libre && !it.parti && it.pts.every((p) => p.y > Hs + 40 * u)) {
        it.parti = true;
        it.li.classList.add("partie");
      }
    });
    dessiner();
    items.filter((it) => !it.parti).forEach((it) => it.pts.forEach((p) => { bouge = Math.max(bouge, Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy)); }));
    bouge = Math.max(bouge, Math.abs(A.phi - A.ophi) * R);
    if (visible && (prise || bouge > 0.01)) requestAnimationFrame(image);
    else enCours = false;
  }
  if (!reduit) {
    const courantDAir = () => {
      A.ophi -= (Math.random() - 0.5) * 0.12 * H;
      items.forEach((it) => lancer(it, (Math.random() - 0.5) * 220, 0));
      setTimeout(courantDAir, 2500 + Math.random() * 3500);
    };
    setTimeout(courantDAir, 2500);
  }

  // tout part d'au-dessus de la scène ; les porte-clés un peu plus haut
  // encore que leur place (chaînes lâches), pour qu'ils retombent l'un
  // après l'autre en tirant sur l'anneau
  function preparerChute() {
    const D = hy + 85 * u;
    chute = { y: -D, vy: 0, rebondi: false };
    items.forEach((it) => {
      const plus = (2 + Math.random() * 5) * u, dx = (Math.random() - 0.5) * 4 * u;
      it.pts.forEach((p, k) => {
        const f = Math.min(1, k / (it.pts.length - 2));
        p.y -= D + plus * f; p.x += dx * f;
        p.ox = p.x; p.oy = p.y;
      });
    });
    dessiner();
  }

  mesurer();
  if ((tomber || gele) && !reduit) {
    preparerChute();
    reveiller();
  } else {
    dessiner();
    if (!reduit) items.forEach((it) => lancer(it, (Math.random() - 0.5) * 500, 0));
  }

  return {
    redimensionner() { if (gele) return; prise = null; chute = null; mesurer(); dessiner(); },
    lacher() { if (!gele) return; gele = false; reveiller(); },
    // on garde le porte-clé n° garde : les autres se décrochent de l'anneau
    // un à un, sautent un peu et tombent hors de la scène
    decrocher(garde) {
      if (reduit) return;
      prise = null;
      let k = 0;
      items.forEach((it, i) => {
        if (i === garde) { it.alphaCible = 0; return; }
        if (it.libre) return;
        setTimeout(() => {
          it.libre = true;
          it.li.classList.add("decroche");
          const cote = Math.sign(it.alpha) || (Math.random() < 0.5 ? -1 : 1);
          const vx = -cote * (180 + Math.random() * 220), vy = -(380 + Math.random() * 260);
          it.pts.forEach((p) => { p.ox = p.x - vx * H; p.oy = p.y - vy * H; });
          A.ophi -= cote * 0.25 * H; // l'anneau, soulagé, se balance
          reveiller();
        }, 70 * k++);
      });
    },
    // où est le porte-clé n° i à l'écran (centre, angle, taille), et le pousser
    boite(i) {
      const it = items[i];
      if (!it || it.parti || gele || reduit) return null;
      const r = scene.getBoundingClientRect(), o = oeillet(it), m = milieu(it);
      return { x: r.left + m.x, y: r.top + m.y, angle: Math.atan2(m.y - o.y, m.x - o.x) - it.angleRepos, l: it.w, h: it.h };
    },
    pousser(i, vx, vy) { if (items[i]) lancer(items[i], vx, vy); },
    // elle parle (bulle dans js/express.js) : sa bouche s'ouvre et se ferme,
    // si une image bouche ouverte est fournie (b.bouche, comme b.paupieres)
    parle(actif) {
      items.forEach((it) => {
        if (!it.bouche) return;
        clearInterval(it.parole);
        it.bouche.style.opacity = 0;
        if (actif && !reduit) it.parole = setInterval(() => {
          it.bouche.style.opacity = it.bouche.style.opacity === "1" ? 0 : 1;
        }, 110 + Math.random() * 60);
      });
    },
    // téléphone secoué (js/express-secousse.js) : ax, ay en m/s² ; les
    // porte-clés partent à l'opposé, chacun un peu différemment
    secouer(ax, ay) {
      if (reduit || gele) return;
      const borne = (v) => Math.max(-SECOUE_MAX, Math.min(SECOUE_MAX, v));
      items.forEach((it) => {
        const k = SECOUE * (0.7 + Math.random() * 0.6);
        lancer(it, borne(-ax * k), borne(-ay * k));
      });
      A.ophi += Math.max(-0.3, Math.min(0.3, ax * 0.012)) * H; // l'anneau tourne un peu
      reveiller();
    },
    // tout revient : l'anneau et ses porte-clés retombent sur le crochet
    raccrocher() {
      if (!items.some((it) => it.libre)) return;
      prise = null;
      items.forEach((it) => {
        it.libre = false; it.parti = false;
        it.alpha = it.alphaCible = it.alpha0;
        it.li.classList.remove("decroche", "partie");
      });
      mesurer();
      if (reduit) { dessiner(); return; }
      preparerChute();
      reveiller();
    },
  };
}
