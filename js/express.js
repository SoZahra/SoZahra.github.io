/*
 * Version classique du portfolio (index.html). Remplit la page avec ses
 * projets (js/projets-classique.js) et les données partagées avec la version
 * jeu (js/whoami.js, js/contact.js), puis anime :
 *   - le trousseau de l'accueil (js/express-trousseau.js) : elle au milieu,
 *     et des porte-clés qui mènent chacun à une page (projets, À propos,
 *     Contact, CV) ;
 *   - la colonne : texte vertical qui accompagne toute la visite et change
 *     de mots selon la section ;
 *   - son petit logo (ses yeux), qui suit la souris.
 */
import { creerTrousseau } from "./express-trousseau.js";
import { introAJouer, jouerIntro } from "./express-intro.js";
import { rendreCV } from "./cv-rendu.js";
import { ecouterSecousses } from "./express-secousse.js";

const P = window.PROJETS_CLASSIQUE || { liste: [] };
// pour essayer la mise en page avec plus de projets : index.html?factices=6
// ajoute des projets fictifs (copies du premier, avec un autre nom)
{
  const n = Number(new URLSearchParams(location.search).get("factices")) || 0;
  const noms = ["Portfolio", "Bibliothèque", "Météo", "Agenda", "Recettes", "Musée", "Carnet", "Galerie", "Studio"];
  for (let k = 0; P.liste.length && P.liste.length < Math.min(n, 12); k++) {
    P.liste.push({ ...P.liste[0], titre: noms[k % noms.length], porteCle: null });
  }
}
const W = window.WHOAMI || {};
const C = window.CONTACT || {};
const GH = window.GITHUB || {};
const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Petit utilitaire : crée un élément avec classe et texte (jamais de HTML brut)
function el(tag, classe, texte) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined) e.textContent = texte;
  return e;
}
const deux = (n) => String(n).padStart(2, "0");
const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const typeEtAnnee = (p) => [p.type, p.annee].filter(Boolean).join(", ");

const annee = new Date().getFullYear();
const metiers = (W.classe || "").split("·").map((s) => s.trim()).filter(Boolean);
document.getElementById("annee").textContent = annee;
document.getElementById("classe").textContent = W.classe || "";
document.getElementById("accueil-devise").textContent = W.devise || "";

/* ---------- La colonne ----------
   Cinq mots posés sur deux lignes, puis tournés d'un quart de tour : la
   ligne 1 devient la colonne de droite. Place = position le long de la
   colonne (en % de sa longueur). Chaque section a ses mots. */
const colonne = document.getElementById("colonne");
const motsColonne = {};
colonne.querySelectorAll("[data-place]").forEach((m) => { motsColonne[m.dataset.place] = m; });
const [prenom, ...resteNom] = (W.nom || "Fatima Zayani").split(" ");
const nomInverse = `${resteNom.join(" ")} ${prenom}`.trim();
// peu de mots : son nom et son métier ; le reste est dans À propos et Contact
// (positions entre 0 et 50 % : le bas de la colonne laisse place au menu)
const PRESENTATION = {
  c: [nomInverse, 0], b: [metiers[0] || "", 0], d: [metiers.slice(1).join(" · "), 0], a: ["", 0], e: ["", 0],
};

// section : "accueil", "apropos", "contact" ou le numéro d'un projet
function textesColonne(section) {
  if (typeof section === "number") {
    const p = P.liste[section];
    return { c: [p.titre, 0], b: [p.type || "", 0], d: ["", 0], a: ["", 0], e: ["", 0] };
  }
  if (section === "projet") return textesColonne(projetCourant);
  if (section === "apropos") return { ...PRESENTATION, b: ["À propos", 0], d: ["", 0] };
  if (section === "cv") return { ...PRESENTATION, c: ["CV", 0], b: ["Mon parcours", 0], d: ["", 0] };
  if (section === "github") return { ...PRESENTATION, c: ["GitHub", 0], b: ["Le code", 0], d: ["", 0] };
  if (section === "contact") return { ...PRESENTATION, c: ["Contact", 0], b: ["Écris-moi", 0], d: ["", 0] };
  return PRESENTATION;
}

let cleColonne = "";
function majColonne(section) {
  const textes = textesColonne(section);
  const cle = JSON.stringify(textes);
  if (cle === cleColonne) return;
  cleColonne = cle;
  Object.entries(textes).forEach(([place, [texte, pos]]) => {
    const m = motsColonne[place];
    if (m.textContent === texte && m.style.getPropertyValue("--pos") === `${pos}%`) return;
    // le mot s'efface en glissant, change, puis revient
    m.classList.add("change");
    setTimeout(() => {
      m.textContent = texte;
      m.style.setProperty("--pos", `${pos}%`);
      m.classList.remove("change");
    }, reduit ? 0 : 220);
  });
}

/* ---------- Un projet : volet de côté ----------
   Comme GitHub et le CV : grand titre, ce que c'est, puis rôle, outils et
   apports en liste à pointillés, et ses écrans. En haut, tous les projets
   pour passer de l'un à l'autre sans revenir au trousseau. */
const projetNav = document.getElementById("projet-nav");
const projetContenu = document.getElementById("projet-contenu");
let projetCourant = 0;

P.liste.forEach((p, i) => {
  const b = el("button");
  b.type = "button";
  b.append(el("span", "num", deux(i + 1)), el("span", "", p.titre));
  b.addEventListener("click", () => ouvrirProjet(i));
  const li = el("li");
  li.append(b);
  projetNav.append(li);
});

function remplirProjet(i) {
  const p = P.liste[i];
  projetCourant = i;
  projetNav.querySelectorAll("button").forEach((b, k) => {
    if (k === i) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
  projetContenu.replaceChildren();
  const tete = el("div", "projet-tete");
  const titre = el("h2", "", p.titre);
  titre.id = "projet-titre";
  tete.append(titre, el("p", "projet-cat", typeEtAnnee(p)));
  projetContenu.append(tete);
  if (p.resume) projetContenu.append(el("p", "projet-resume", p.resume));
  const texte = el("div", "projet-texte");
  (p.description || []).forEach((d) => texte.append(el("p", "", d)));
  // ou des paragraphes titrés : le problème, la réponse…
  (p.texte || []).forEach((t) => {
    const bloc = el("div", "projet-bloc");
    bloc.append(el("h3", "", t.titre), el("p", "", t.texte));
    texte.append(bloc);
  });
  projetContenu.append(texte);
  // rôle, outils, apports : nom … valeur, comme les langages de GitHub
  const infos = el("dl", "projet-infos");
  const ligne = (nom, valeur) => {
    const d = el("div");
    d.append(el("dt", "", nom), el("span", "points"), el("dd", "", valeur));
    infos.append(d);
  };
  (p.infos || []).forEach(([nom, valeur]) => ligne(nom, valeur));
  if (p.role) ligne("Rôle", p.role);
  if (p.outils && p.outils.length) ligne("Outils", p.outils.join(", "));
  if (p.effets && p.effets.length) ligne("Apports", p.effets.join(", "));
  projetContenu.append(infos);
  if (p.liens && p.liens.length) {
    const liens = el("p", "projet-liens");
    p.liens.forEach((l) => {
      const a = el("a", "", `${l.libelle} ↗`);
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      liens.append(a);
    });
    projetContenu.append(liens);
  }
  // le parcours : écrans numérotés dans l'ordre, chacun avec sa légende
  if (p.parcours && p.parcours.length) {
    projetContenu.append(el("h3", "apropos-rubrique", "Le parcours"));
    const ol = el("ol", "projet-parcours");
    p.parcours.forEach((e, k) => {
      const li = el("li");
      const img = el("img");
      Object.assign(img, { src: e.src, alt: e.alt, width: e.l, height: e.h, decoding: "async", loading: "lazy" });
      const legende = el("div", "legende");
      legende.append(el("span", "num", deux(k + 1)), el("strong", "", e.titre || ""), el("p", "", e.legende || ""));
      li.append(img, legende);
      ol.append(li);
    });
    projetContenu.append(ol);
  }
  if (p.ecrans && p.ecrans.length) {
    projetContenu.append(el("h3", "apropos-rubrique", p.parcours ? "Les autres écrans" : "Maquettes"));
    // que des écrans de téléphone : côte à côte plutôt qu'empilés
    const queTelephones = p.ecrans.every((e) => e.taille === "telephone");
    const ecrans = el("div", queTelephones ? "projet-ecrans telephones" : "projet-ecrans");
    // chaque écran est un bouton : en petit (deux par ligne), il s'ouvre en grand (loupe)
    const liste = p.ecrans.map((e) => ({ src: e.src, alt: e.alt }));
    p.ecrans.forEach((e, k) => {
      const b = el("button", `projet-ecran${e.taille === "grand" ? " grand" : ""}${e.taille === "telephone" ? " telephone" : ""}`);
      b.type = "button";
      b.setAttribute("aria-label", `Voir en grand : ${e.alt}`);
      const img = el("img", e.taille === "telephone" ? "est-telephone" : "");
      Object.assign(img, { src: e.src, alt: "", width: e.l, height: e.h, decoding: "async", loading: "lazy" });
      b.append(img);
      b.addEventListener("click", () => ouvrirLoupe(liste, k, b));
      ecrans.append(b);
    });
    projetContenu.append(ecrans);
  }
  // suivant : on enchaîne sans remonter
  if (P.liste.length > 1) {
    const n = (i + 1) % P.liste.length;
    const suivant = el("button", "projet-suivant");
    suivant.type = "button";
    suivant.append(el("span", "", "Projet suivant"), el("strong", "", `${P.liste[n].titre} →`));
    suivant.addEventListener("click", () => ouvrirProjet(n));
    projetContenu.append(suivant);
  }
}

/* La loupe : une maquette en grand, par-dessus tout. Elle part de sa
   vignette et y retourne ; flèches (et ← →) pour passer à la voisine,
   Échap, ✕ ou un clic à côté pour la refermer. */
const loupe = el("div", "loupe");
loupe.hidden = true;
loupe.setAttribute("role", "dialog");
loupe.setAttribute("aria-modal", "true");
loupe.setAttribute("aria-label", "Maquette en grand");
const loupeImage = el("img", "loupe-image");
loupeImage.draggable = false;
const loupeFermer = el("button", "loupe-fermer", "✕");
const loupePrec = el("button", "loupe-fleche loupe-prec", "←");
const loupeSuiv = el("button", "loupe-fleche loupe-suiv", "→");
const loupeCompte = el("p", "loupe-compte");
[loupeFermer, loupePrec, loupeSuiv].forEach((b) => (b.type = "button"));
loupeFermer.setAttribute("aria-label", "Fermer");
loupePrec.setAttribute("aria-label", "Maquette précédente");
loupeSuiv.setAttribute("aria-label", "Maquette suivante");
loupe.append(loupeImage, loupeFermer, loupePrec, loupeSuiv, loupeCompte);
document.body.append(loupe);
let enLoupe = null; // { liste, k, depuis }
function montrerDansLoupe() {
  const { liste, k } = enLoupe;
  loupeImage.src = liste[k].src;
  loupeImage.alt = liste[k].alt;
  loupeCompte.textContent = `${k + 1} / ${liste.length}`;
  loupePrec.hidden = loupeSuiv.hidden = liste.length < 2;
}
// de la vignette à la loupe (ou retour)
function trajetLoupe(depuis) {
  const de = depuis.getBoundingClientRect(), vers = loupeImage.getBoundingClientRect();
  if (!vers.width || !de.width) return null;
  return [
    { transform: `translate(${de.left + de.width / 2 - (vers.left + vers.width / 2)}px, ${de.top + de.height / 2 - (vers.top + vers.height / 2)}px) scale(${de.width / vers.width})` },
    { transform: "none" },
  ];
}
async function ouvrirLoupe(liste, k, depuis) {
  enLoupe = { liste, k, depuis };
  montrerDansLoupe();
  try { await loupeImage.decode(); } catch (e) { /* sans glissement */ }
  loupe.hidden = false;
  loupeFermer.focus({ preventScroll: true });
  if (reduit) return;
  loupe.animate([{ backgroundColor: "rgba(24, 20, 18, 0)" }, { backgroundColor: "rgba(24, 20, 18, 0.9)" }], { duration: 300 });
  const t = trajetLoupe(depuis);
  if (t) loupeImage.animate(t, { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
}
async function fermerLoupe(vite) {
  if (!enLoupe) return;
  const { liste, k, depuis } = enLoupe;
  enLoupe = null;
  // revient à la vignette de l'écran affiché (on a pu en changer)
  const vignette = depuis.parentElement?.children[k] || depuis;
  if (!reduit && !vite) {
    const t = trajetLoupe(vignette);
    loupe.animate([{ backgroundColor: "rgba(24, 20, 18, 0.9)" }, { backgroundColor: "rgba(24, 20, 18, 0)" }], { duration: 320, fill: "forwards" });
    [loupeFermer, loupePrec, loupeSuiv, loupeCompte].forEach((b) => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }));
    if (t) await loupeImage.animate(t.reverse(), { duration: 340, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" }).finished.catch(() => {});
  }
  loupe.hidden = true;
  loupe.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  if (!vite && liste.length) vignette.focus({ preventScroll: true });
}
function loupeVoisine(d) {
  if (!enLoupe) return;
  enLoupe.k = (enLoupe.k + d + enLoupe.liste.length) % enLoupe.liste.length;
  montrerDansLoupe();
  if (!reduit) loupeImage.animate([{ opacity: 0, transform: `translateX(${d * 24}px)` }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
}
loupeFermer.addEventListener("click", () => fermerLoupe());
loupePrec.addEventListener("click", () => loupeVoisine(-1));
loupeSuiv.addEventListener("click", () => loupeVoisine(1));
loupe.addEventListener("click", (e) => { if (e.target === loupe) fermerLoupe(); });
// Échap ferme la loupe d'abord (pas le volet) ; ← → passent d'un écran à l'autre
document.addEventListener("keydown", (e) => {
  if (!enLoupe) return;
  if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); fermerLoupe(); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); loupeVoisine(-1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); loupeVoisine(1); }
}, true);

function ouvrirProjet(i) {
  remplirProjet(i);
  if (voletOuvert === "projet") {
    volets.projet.scrollTop = 0;
    volets.projet.querySelector("[data-fermer]").focus({ preventScroll: true });
    reveiller();
  } else ouvrirVolet("projet");
}

/* ---------- À propos ---------- */
document.getElementById("devise").textContent = W.devise || "";
const histoire = document.getElementById("histoire");
(W.histoire || []).forEach((h) => histoire.append(el("p", "", h)));
const faire = document.getElementById("faire");
(W.faire || []).forEach((f) => {
  const li = el("li");
  li.append(el("strong", "", f.titre), el("span", "", f.texte));
  faire.append(li);
});
const enCeMoment = document.getElementById("en-ce-moment");
if (W.enCeMoment) {
  enCeMoment.append(el("span", "en-ce-moment-titre", "En ce moment"), el("span", "", W.enCeMoment));
} else enCeMoment.hidden = true;

/* son coin : le tableau en liège et l'étagère en laiton (atelier dans
   js/whoami.js). Chaque objet est un bouton ; au clic, il vient en grand
   (sa copie glisse de sa place jusqu'au premier plan) avec sa carte en lin. */
// le texte d'un objet : un champ de whoami.js ("devise", "histoire.0",
// "faire.1"…) ou le texte tel quel
function texteAtelier(cle) {
  if (!cle || !/^[a-zA-Z]+(\.\d+)?$/.test(cle)) return cle || "";
  const [champ, n] = cle.split(".");
  let v = W[champ];
  if (n !== undefined) v = v?.[+n];
  if (v && typeof v === "object") v = v.texte;
  return typeof v === "string" ? v : cle;
}
const atelier = document.getElementById("atelier");
// le dessus de la planche (en % de la hauteur de la scène) : les objets y sont posés
const PLANCHE = 75.1;
/* Les objets de l'étagère s'attrapent : on les soulève, on les déplace, et
   lâchés ils retombent sur la planche (petit rebond). Un clic sans bouger
   ouvre l'objet, comme avant. */
// rien ne se chevauche sur la planche : de gauche à droite, chaque objet
// commence après le précédent (1 % d'écart), puis, si ça déborde à droite,
// on repousse de droite à gauche. Les objets déplacés glissent.
function faireDeLaPlace(pose) {
  const largeur = atelier.getBoundingClientRect().width;
  const objets = [...atelier.querySelectorAll(".atelier-objet.etagere")].map((el) => ({
    el, x: parseFloat(el.style.left), demi: (el.offsetWidth / largeur) * 50,
  }));
  objets.sort((a, b) => a.x - b.x || (a.el === pose ? -1 : 1));
  const avant = objets.map((o) => o.x), ECART = 1;
  for (let i = 0; i < objets.length; i++) {
    const min = i ? objets[i - 1].x + objets[i - 1].demi + ECART + objets[i].demi : 2 + objets[i].demi;
    objets[i].x = Math.max(objets[i].x, min);
  }
  for (let i = objets.length - 1; i >= 0; i--) {
    const max = i < objets.length - 1 ? objets[i + 1].x - objets[i + 1].demi - ECART - objets[i].demi : 98 - objets[i].demi;
    objets[i].x = Math.min(objets[i].x, max);
  }
  objets.forEach((o, i) => {
    if (Math.abs(o.x - avant[i]) < 0.05) return;
    o.el.style.left = `${o.x}%`;
    if (!reduit && o.el !== pose) {
      o.el.animate([{ left: `${avant[i]}%` }, { left: `${o.x}%` }], { duration: 380, easing: "cubic-bezier(0.3, 0.7, 0.2, 1)" });
    }
  });
}
function deplacable(b) {
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || objetEnGrand) return;
    const scene = atelier.getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY;
    const gauche0 = parseFloat(b.style.left), haut0 = parseFloat(b.style.top);
    let bouge = false, penche = 0;
    b.getAnimations().forEach((a) => a.cancel());
    const suivre = (ev) => {
      if (!bouge && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!bouge) { bouge = true; b.classList.add("tenu"); b.setPointerCapture(ev.pointerId); }
      const demi = (b.offsetWidth / scene.width) * 50;
      const x = Math.min(98 - demi, Math.max(2 + demi, gauche0 + ((ev.clientX - x0) / scene.width) * 100));
      const y = Math.min(PLANCHE, Math.max(PLANCHE - 40, haut0 + ((ev.clientY - y0) / scene.height) * 100));
      b.style.left = `${x}%`;
      b.style.top = `${y}%`;
      // il penche dans le sens où on le tire, puis se redresse
      penche = Math.max(-14, Math.min(14, penche * 0.7 + ev.movementX * 0.9));
      b.style.setProperty("--r", `${penche}deg`);
    };
    const lacher = () => {
      removeEventListener("pointermove", suivre);
      removeEventListener("pointerup", lacher);
      removeEventListener("pointercancel", lacher);
      if (!bouge) return;
      b.classList.remove("tenu");
      b.style.setProperty("--r", "0deg");
      b.dataset.glisse = "1";
      setTimeout(() => delete b.dataset.glisse, 0); // (après le clic qui suit)
      // il retombe sur la planche, et les autres se poussent pour lui faire place
      faireDeLaPlace(b);
      const de = parseFloat(b.style.top);
      b.style.top = `${PLANCHE}%`;
      if (reduit || de >= PLANCHE - 0.2) return;
      const chute = Math.sqrt((PLANCHE - de) / 40);
      b.animate([
        { top: `${de}%`, easing: "cubic-bezier(0.5, 0, 1, 1)" },
        { top: `${PLANCHE}%`, offset: 0.72, easing: "ease-out" },
        { top: `${PLANCHE - Math.min(2, (PLANCHE - de) * 0.08)}%`, offset: 0.86, easing: "ease-in" },
        { top: `${PLANCHE}%` },
      ], { duration: 260 + 420 * chute });
    };
    addEventListener("pointermove", suivre);
    addEventListener("pointerup", lacher);
    addEventListener("pointercancel", lacher);
  });
}
const tableauLiege = document.getElementById("atelier-tableau");
(W.atelier || []).forEach((o) => {
  const b = el("button", `atelier-objet ${o.ou}${o.accent ? " accent" : ""}`);
  b.type = "button";
  b.setAttribute("aria-label", `${o.sur} : ${o.titre}`);
  const img = el("img", "atelier-image");
  Object.assign(img, { src: o.src, alt: "", draggable: false, decoding: "async" });
  // le bouton prend les proportions de son image
  img.addEventListener("load", () => { b.style.aspectRatio = `${img.naturalWidth} / ${img.naturalHeight}`; }, { once: true });
  b.append(img);
  Object.assign(b.style, { left: `${o.x}%`, top: o.ou === "tableau" ? `${o.y}%` : `${PLANCHE}%`, height: `${o.h}%` });
  b.style.setProperty("--r", `${o.r || 0}deg`);
  if (o.punaise) {
    const p = el("span", "atelier-punaise");
    Object.assign(p.style, { left: `${o.punaise[0] * 100}%`, top: `${o.punaise[1] * 100}%` });
    b.append(p);
  }
  if (o.mot) {
    const [mot, x, y, taille] = o.mot, m = el("span", "atelier-mot", mot);
    Object.assign(m.style, { left: `${x}%`, top: `${y}%`, fontSize: `${taille}cqw` });
    b.append(m);
  }
  // (un objet qu'on vient de déplacer ne s'ouvre pas)
  b.addEventListener("click", () => { if (!b.dataset.glisse) montrerObjet(b, o); });
  if (o.ou === "etagere") deplacable(b);
  (o.ou === "tableau" ? tableauLiege : atelier).append(b);
});

const detail = document.getElementById("atelier-detail");
const detailImage = document.getElementById("atelier-detail-image");
const detailCarte = detail.querySelector(".atelier-carte");
let objetEnGrand = null;
// l'image en grand part de la place de l'objet (ou y retourne)
function trajet(b, o) {
  const de = b.getBoundingClientRect(), vers = detailImage.getBoundingClientRect();
  return [
    { transform: `translate(${de.left - vers.left}px, ${de.top - vers.top}px) scale(${de.width / vers.width}, ${de.height / vers.height}) rotate(${o.r || 0}deg)` },
    { transform: "none" },
  ];
}
async function montrerObjet(b, o) {
  if (objetEnGrand) return;
  objetEnGrand = { b, o };
  detailImage.src = o.src;
  document.getElementById("atelier-detail-sur").textContent = o.sur || "";
  document.getElementById("atelier-detail-titre").textContent = o.titre || "";
  const texte = document.getElementById("atelier-detail-texte");
  texte.textContent = texteAtelier(o.texte);
  if (o.sous) texte.prepend(el("small", "", texteAtelier(o.sous)));
  detail.classList.toggle("accent", Boolean(o.accent));
  try { await detailImage.decode(); } catch (e) { /* tant pis : sans glissement */ }
  detail.hidden = false;
  b.classList.add("en-grand");
  document.getElementById("atelier-detail-fermer").focus({ preventScroll: true });
  if (reduit) return;
  detailImage.animate(trajet(b, o), { duration: 480, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  detailCarte.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
    { duration: 360, delay: 140, easing: "ease-out", fill: "backwards" });
}
async function reposerObjet(vite) {
  if (!objetEnGrand) return;
  const { b, o } = objetEnGrand;
  objetEnGrand = null;
  if (!reduit && !vite) {
    detailCarte.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    const retour = detailImage.animate(trajet(b, o).reverse(), { duration: 380, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" });
    detail.animate([{ backgroundColor: "rgba(201, 201, 199, 0.86)" }, { backgroundColor: "rgba(201, 201, 199, 0)" }], { duration: 380, fill: "forwards" });
    await retour.finished.catch(() => {});
  }
  detail.hidden = true;
  detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  b.classList.remove("en-grand");
  if (!vite) b.focus({ preventScroll: true });
}
document.getElementById("atelier-detail-fermer").addEventListener("click", () => reposerObjet());
detail.addEventListener("click", (e) => { if (e.target === detail) reposerObjet(); });
// Échap : d'abord l'objet en grand, pas tout le volet
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && objetEnGrand) { e.stopImmediatePropagation(); e.preventDefault(); reposerObjet(); }
}, true);

/* ---------- Contact ---------- */
const email = document.getElementById("email");
email.textContent = C.email || "";
email.href = `mailto:${C.email || ""}`;
const copieOk = document.getElementById("copie-ok");
document.getElementById("copier").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(C.email || "");
    copieOk.textContent = "Adresse copiée !";
  } catch (e) {
    copieOk.textContent = "Copie impossible : sélectionne l'adresse à la main.";
  }
  setTimeout(() => { copieOk.textContent = ""; }, 2500);
});
const liens = document.getElementById("liens");
const vus = new Set();
[...(C.cadres || []), ...(W.liens || [])].forEach((l) => {
  if (vus.has(l.url)) return;
  vus.add(l.url);
  const a = el("a", "", `${l.libelle} ↗`);
  a.href = l.url;
  if (l.telecharger) a.setAttribute("download", "");
  else { a.target = "_blank"; a.rel = "noopener"; }
  const li = el("li");
  li.append(a);
  liens.append(li);
});

/* ---------- Le trousseau ----------
   Elle au milieu (elle mène à « À propos »), puis les porte-clés des pages,
   en alternance de part et d'autre : dossier (projets), enveloppe
   (Contact), CV, ordinateur (GitHub). anneau = où passe la chaîne dans
   l'image (fractions de sa largeur et de sa hauteur). Les porte-clés par
   projet (porteCle dans js/projets-classique.js) ne sont plus accrochés :
   le dossier les remplace (novembre 2026). */
const CV = window.CV || null;
const PAGES = [
  { src: "images/porte-cles/dossier.webp", ratio: 1019 / 900, hauteur: 21, chaine: 4, anneau: [0.498, 0.012], penche: 0.5,
    etiquette: "Projets", section: "accueil", sur: `${P.liste.length} projets`, titre: "Projets", volet: "projet",
    clic: () => (voletOuvert === "projet" ? fermerVolet() : fichesOuvertes ? rangerFiches() : sortirFiches()) },
  { src: "images/porte-cles/enveloppe.webp", ratio: 981 / 900, hauteur: 19, chaine: 4, anneau: [0.5, 0.012], penche: 0.5,
    etiquette: "Contact", section: "contact", sur: "Écris-moi", titre: "Contact", lien: "#contact" },
];
// le CV : un volet de côté, comme GitHub (son CV en page web + le PDF)
if (CV) {
  PAGES.push({ src: "images/porte-cles/cv.webp", ratio: 650 / 900, hauteur: 21, chaine: 28, anneau: [0.509, 0.012], penche: 0.27,
    etiquette: "CV", section: "cv", sur: "Mon parcours", titre: "CV", volet: "cv",
    clic: () => (voletOuvert === "cv" ? fermerVolet() : ouvrirVolet("cv")) });
}
// le côté code : l'ordinateur ouvre le volet GitHub (en face du CV) ; les
// autres porte-clés se décrochent, lui se range à gauche avec l'anneau
if (GH.pseudo) {
  PAGES.push({ src: "images/porte-cles/dev.webp", ratio: 714 / 900, hauteur: 20, chaine: 28, anneau: [0.507, 0.012], penche: 0.27,
    etiquette: "GitHub", section: "github", sur: "Le code", titre: "GitHub", volet: "github",
    clic: () => (voletOuvert === "github" ? fermerVolet() : ouvrirVolet("github")) });
}
const breloques = [
  { src: "images/porte-cles/fatima.webp", ratio: 329 / 900, hauteur: 52, chaine: 6, anneau: [0.524, 0.007],
    paupieres: { src: "images/porte-cles/fatima-yeux-fermes.webp", x: 0.3512, y: 0.1668, w: 0.3667, h: 0.0447 },
    bouche: { src: "images/porte-cles/fatima-bouche.webp", x: 0.4327, y: 0.2160, w: 0.2119, h: 0.0477 },
    etiquette: "À propos", section: "apropos", sur: "À propos · Qui je suis", titre: W.nom || "Fatima Zayani", volet: "apropos",
    clic: () => (voletOuvert === "apropos" ? fermerVolet() : ouvrirVolet("apropos")) },
  ...PAGES,
];

/* ---------- Les fiches des projets ----------
   Le dossier (et « Projets » du menu) : une fiche papier par projet sort du
   porte-clé dossier et vole se poser, un peu de travers (sur ordinateur, le
   trousseau se pousse à gauche pour leur laisser la place). Une fiche ouvre
   son projet ; Échap, un clic à côté ou le dossier les font rentrer. */
const fiches = document.getElementById("projets");
let fichesOuvertes = false;
const grandDossier = fiches.querySelector(".grand-dossier");
// le porte-clé dossier : son numéro sur le trousseau, et où il est à
// l'écran (centre, taille, angle) ; à défaut, le milieu de l'écran
const iDossier = () => breloques.findIndex((b) => b.volet === "projet");
function boiteDossier() {
  const b = trousseau?.boite(iDossier());
  return b ? b : { x: innerWidth / 2, y: innerHeight * 0.4, h: 60, angle: 0 };
}
// pendant que le grand dossier est là, le petit (dont il sort) est caché
const porteCleDossier = (cache) => document.querySelectorAll(".breloque")[iDossier()]?.classList.toggle("en-grand", cache);
const COURBE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
// le grand dossier, depuis le porte-clé (ou vers lui si retour)
function grandir(porteCle, retour) {
  const r = grandDossier.getBoundingClientRect();
  const s = porteCle.h / r.height;
  const loin = {
    transform: `translate(${porteCle.x - (r.left + r.width / 2)}px, ${porteCle.y - (r.top + r.height / 2)}px) rotate(${porteCle.angle}rad) scale(${s})`,
    opacity: 0,
  };
  const images = [loin, { opacity: 1, offset: 0.15 }, { transform: "none", opacity: 1 }];
  return grandDossier.animate(retour ? images.reverse() : images, {
    duration: reduit ? 0 : retour ? 480 : 700, delay: retour ? 260 : 0,
    easing: retour ? "cubic-bezier(0.5, 0, 0.75, 0)" : COURBE, fill: "both",
  });
}
// les fiches remontent de l'intérieur du dossier (ou y redescendent)
function glisser(retour) {
  return [...fiches.querySelectorAll("li")].map((li, k, tout) => li.animate(
    [{ transform: "translateY(75%)" }, { transform: "none" }][retour ? "reverse" : "slice"](),
    {
      duration: reduit ? 0 : retour ? 260 : 620, delay: reduit ? 0 : retour ? (tout.length - 1 - k) * 40 : 420 + k * 110,
      easing: retour ? "ease-in" : "cubic-bezier(0.25, 1.2, 0.4, 1)", fill: "both",
    }));
}
function arreterAnimations() {
  [grandDossier, ...fiches.querySelectorAll("li")].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
}
function sortirFiches() {
  if (fichesOuvertes) return;
  fermerVolet();
  fichesOuvertes = true;
  const depuis = boiteDossier();
  // les autres porte-clés se décrochent et tombent ; le dossier grandit au milieu
  trousseau?.decrocher(iDossier());
  porteCleDossier(true);
  document.documentElement.classList.add("fiches-ouvertes");
  fiches.classList.add("ouvert");
  arreterAnimations();
  grandir(depuis, false);
  glisser(false);
  // au clavier seulement : à la souris, le cadre du focus gênerait
  if (auClavier) fiches.querySelector("button")?.focus({ preventScroll: true });
}
// raccrocher : les porte-clés tombés reviennent (sauf si on ouvre un projet :
// le volet garde le dossier seul, comme maintenant)
function rangerFiches(anime = true, raccrocher = true) {
  if (!fichesOuvertes) return;
  fichesOuvertes = false;
  const vers = boiteDossier();
  document.documentElement.classList.remove("fiches-ouvertes");
  if (raccrocher) trousseau?.raccrocher();
  const fin = () => { if (!fichesOuvertes) { fiches.classList.remove("ouvert"); arreterAnimations(); porteCleDossier(false); } };
  if (!anime || reduit) { fin(); return; }
  const tout = [...glisser(true), grandir(vers, true)];
  Promise.all(tout.map((a) => a.finished)).then(fin, () => {});
}
// Tirer une fiche hors du dossier : elle suit le pointeur vers le haut ;
// sortie au-delà d'un tiers de sa hauteur, elle s'envole et ouvre le projet,
// sinon elle redescend. Un simple clic la fait juste remonter un peu.
const aide = document.getElementById("dossier-aide");
function tirerFiche(li, b, ouvrir) {
  let depart = null, dy = 0;
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !fichesOuvertes) return;
    e.preventDefault();
    li.getAnimations().forEach((a) => a.cancel()); // l'arrivée est finie : même position
    depart = e.clientY; dy = 0;
    b.setPointerCapture(e.pointerId);
    li.classList.add("tiree");
  });
  b.addEventListener("pointermove", (e) => {
    if (depart === null) return;
    dy = Math.min(0, e.clientY - depart);
    li.style.transform = `translateY(${dy}px)`;
  });
  const lacher = () => {
    if (depart === null) return;
    depart = null;
    li.style.transform = "";
    if (-dy > li.offsetHeight / 3) {
      // sortie : elle s'envole, puis le projet s'ouvre
      li.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${dy - innerHeight * 0.7}px)`, opacity: 0 }],
        { duration: reduit ? 0 : 380, easing: "cubic-bezier(0.4, 0, 0.9, 0.5)", fill: "forwards" })
        .finished.then(() => { li.classList.remove("tiree"); ouvrir(); }, () => {});
      return;
    }
    li.classList.remove("tiree");
    if (dy > -6) {
      // un clic : elle remonte un peu et retombe, et la consigne s'allume
      li.animate([{ transform: "none" }, { transform: "translateY(-14%)", offset: 0.35 }, { transform: "none" }],
        { duration: reduit ? 0 : 650, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" });
      aide.classList.remove("appel"); void aide.offsetWidth; aide.classList.add("appel");
      return;
    }
    li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }],
      { duration: reduit ? 0 : 420, easing: "cubic-bezier(0.25, 1.3, 0.45, 1)" });
  };
  b.addEventListener("pointerup", lacher);
  b.addEventListener("pointercancel", lacher);
}
// un clic à côté des fiches (pas sur le trousseau ni sur « Projets ») les range
document.addEventListener("click", (e) => {
  if (!fichesOuvertes || e.target.closest("#projets, .breloque, a[href='#projets']")) return;
  rangerFiches();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && fichesOuvertes) rangerFiches(); });
let auClavier = false;
addEventListener("keydown", () => { auClavier = true; }, true);
addEventListener("pointerdown", () => { auClavier = false; }, true);

// au survol d'un porte-clé : la légende et la colonne disent où il mène
const legendeSur = document.getElementById("legende-sur");
const legendeTitre = document.getElementById("legende-titre");
// pas de consigne : le trousseau se comprend seul (la légende ne parle qu'au survol)
const consigne = "";
legendeSur.textContent = consigne;
let survole = -1;
function auSurvol(i) {
  survole = i;
  const b = breloques[i];
  legendeSur.textContent = b ? b.sur : consigne;
  legendeTitre.textContent = b ? b.titre : "";
  reveiller();
}
const sceneTrousseau = document.getElementById("trousseau");
let trousseau = null;
// l'intro (ses yeux en grand, js/express-intro.js), une fois par session :
// le trousseau attend en haut, puis tombe quand elle se termine
const intro = introAJouer(reduit);
try {
  // à la première visite (ou avec ?chute), le trousseau tombe sur le crochet
  let tomber = new URLSearchParams(location.search).has("chute");
  try {
    if (!localStorage.getItem("trousseau-vu")) tomber = true;
    localStorage.setItem("trousseau-vu", "1");
  } catch (e) { /* sans mémoire : pas de chute */ }
  trousseau = creerTrousseau(sceneTrousseau, { breloques, reduit, auSurvol, tomber, enAttente: intro });
} catch (e) {
  sceneTrousseau.hidden = true; // il reste le sommaire et les liens du menu
}
if (intro) jouerIntro({ quandOuvert: () => { if (trousseau) trousseau.lacher(); attendreUnClic(); } });

/* ---------- Elle parle ----------
   Si personne n'a touché un porte-clé au bout de 5 s, elle le suggère
   dans une bulle, à côté de sa tête (elle la suit quand le trousseau
   bouge). Le texte s'écrit lettre à lettre, sa bouche bouge. Ce premier
   message : une fois par visite. Ensuite, de temps en temps, dès que
   personne n'a rien fait depuis ATTENTE_RELANCE, elle relance (RELANCES,
   chacune son tour). */
const ATTENTE_PAROLE = 5000;
const ATTENTE_RELANCE = 15000;
const TACTILE = matchMedia("(hover: none)").matches;
// (porte‑clé : trait d'union insécable, pour ne pas le couper en fin de ligne)
const PAROLE = TACTILE
  ? "Psst… Touche un porte‑clé, chacun ouvre une page !"
  : "Psst… Clique sur un porte‑clé, chacun ouvre une page !";
// ses relances (textes provisoires, à elle de les réécrire)
const RELANCES = [
  "Le dossier bordeaux, ce sont mes projets.",
  TACTILE ? "Touche‑moi, je te raconte qui je suis." : "Clique sur moi, je te raconte qui je suis.",
  "Tu peux attraper les porte‑clés… et même les lancer !",
  "Une lettre à m'écrire ? L'enveloppe est là pour ça.",
  "Mon CV est brodé, juste à côté de moi.",
];
let aTouche = false, relance = 0, derniereAction = Date.now(), enTrainDeParler = false;
sceneTrousseau.addEventListener("pointerdown", (e) => { if (e.target.closest(".breloque")) aTouche = true; }, true);
sceneTrousseau.addEventListener("keydown", () => { aTouche = true; }, true);
// toute action remet le compte à zéro
["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"].forEach((t) =>
  addEventListener(t, () => { derniereAction = Date.now(); }, { capture: true, passive: true }));
// pas pendant qu'un volet, le dossier ou l'onglet caché occupent la page
const occupe = () => document.hidden || voletOuvert || fichesOuvertes || enTrainDeParler;
function attendreUnClic() {
  let deja = false;
  try { deja = !!sessionStorage.getItem("elle-a-parle"); } catch (e) { /* tant pis */ }
  if (!deja) setTimeout(function essayer() {
    if (!trousseau) return;
    if (aTouche) return;
    if (occupe()) { setTimeout(essayer, 3000); return; }
    parler(PAROLE);
  }, ATTENTE_PAROLE);
  // les relances, quand plus rien ne bouge
  setInterval(() => {
    if (!trousseau || occupe() || Date.now() - derniereAction < ATTENTE_RELANCE) return;
    parler(RELANCES[relance++ % RELANCES.length]);
  }, 2000);
}
if (!intro) attendreUnClic(); // (après les déclarations ci-dessus)
// true : la bulle photographiée (bulle.webp, faite par elle avec Gemini) ;
// false : la bulle dessinée en SVG (coudreBulle), essayée avant
const BULLE_TISSU = true;
// la bulle en lin brodé, comme l'enveloppe : la forme (avec sa pointe en
// bas à gauche, vers elle) remplie du lin de l'enveloppe, et une couture de
// points bordeaux qui suit le bord. Dessinée à la taille de la bulle.
function coudreBulle(bulle) {
  const w = bulle.offsetWidth, h = bulle.offsetHeight;
  // le contour, rentré de i px (0 = bord du tissu, 7 = la couture)
  const forme = (i) => {
    const r = 16 - i * 0.6, b = h - i;
    return `M${i + r},${i} H${w - i - r} Q${w - i},${i} ${w - i},${i + r} V${b - r} Q${w - i},${b} ${w - i - r},${b}`
      + ` H${46 - i * 0.4} L${8 + i * 0.9},${h + 16 - i * 1.6} L${22 + i * 0.4},${b}`
      + ` H${i + r} Q${i},${b} ${i},${b - r} V${i + r} Q${i},${i} ${i + r},${i} Z`;
  };
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "bulle-fond");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", `0 0 ${w} ${h + 18}`);
  svg.setAttribute("width", w); svg.setAttribute("height", h + 18);
  svg.innerHTML = `
    <defs><pattern id="bulle-lin" patternUnits="userSpaceOnUse" width="120" height="200">
      <image href="images/porte-cles/lin.webp" width="120" height="200"/></pattern></defs>
    <path d="${forme(0)}" fill="url(#bulle-lin)"/>
    <path d="${forme(0)}" fill="none" stroke="rgba(120,100,80,.35)" stroke-width="1.2"/>
    <path d="${forme(7)}" fill="none" stroke="rgba(60,30,20,.25)" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" transform="translate(.5 .8)"/>
    <path d="${forme(7)}" fill="none" stroke="#6e1f30" stroke-width="2.2" stroke-dasharray="6 5" stroke-linecap="round"/>`;
  bulle.prepend(svg);
}

// une bulle (nom + texte) qui suit l'élément cible, à sa droite (à sa
// gauche s'il n'y a pas la place) ; retirer() la fait disparaître.
// haut : où arrive la pointe, en fraction de la hauteur de la cible ;
// dessus : la bulle au-dessus de la cible, sa pointe (en bas, à 7 % de
// sa largeur) sur le milieu de la cible.
const POINTE = 0.07;
function bulleSur(cible, nom, texte, { classe = "", haut = 0.1, dessus = false } = {}) {
  const bulle = el("p", `bulle ${classe}`);
  bulle.setAttribute("role", "status");
  // tout le texte est là dès le début, la suite encore invisible : les
  // mots ne sautent pas d'une ligne à l'autre pendant l'écriture
  const dit = el("span"), reste = el("span", "bulle-reste", texte);
  const mots = el("span", "bulle-texte");
  mots.append(dit, reste);
  bulle.append(el("span", "bulle-nom", nom), mots);
  document.body.append(bulle);
  if (BULLE_TISSU) {
    // la vraie bulle en lin brodé (image), le texte imprimé dans la toile
    bulle.classList.add("tissu");
    const fond = el("img", "bulle-fond");
    Object.assign(fond, { src: "images/porte-cles/bulle.webp", alt: "", draggable: false });
    bulle.prepend(fond);
  } else coudreBulle(bulle);
  let suivre = 0;
  const placer = () => {
    const r = cible.getBoundingClientRect(), l = bulle.offsetWidth, ecart = Math.min(r.width * 0.5, 30);
    // à ne pas dépasser : le bord de l'écran, ou le volet de côté ouvert
    const cote = document.documentElement.classList.contains("trousseau-de-cote") && innerWidth > 760;
    const limite = cote ? innerWidth * 0.44 : innerWidth - 12;
    const cx = r.left + r.width / 2;
    // (au téléphone, toujours à droite : à gauche, il y a son nom et son métier)
    const aGauche = innerWidth <= 760 ? false
      : dessus ? cx - l * POINTE + l > limite : r.right + ecart + l > limite;
    bulle.classList.toggle("a-gauche", aGauche);
    let x = dessus ? (aGauche ? cx - l * (1 - POINTE) : cx - l * POINTE)
      : (aGauche ? r.left - ecart - l : r.right + ecart);
    // (au téléphone, la place manque des deux côtés : elle reste dans l'écran)
    x = Math.max(8, Math.min(x, innerWidth - l - 8));
    bulle.style.transform = `translate(${Math.round(x)}px, ${Math.round(r.top + r.height * haut - bulle.offsetHeight)}px)`;
    suivre = requestAnimationFrame(placer);
  };
  placer();
  requestAnimationFrame(() => bulle.classList.add("visible"));
  const retirer = () => {
    bulle.classList.remove("visible");
    setTimeout(() => { cancelAnimationFrame(suivre); bulle.remove(); }, 400);
  };
  return { bulle, dit, reste, retirer };
}

function parler(texte) {
  const tete = sceneTrousseau.querySelector(".breloque-paupieres");
  if (!tete) return;
  try { sessionStorage.setItem("elle-a-parle", "1"); } catch (e) { /* tant pis */ }
  const { dit, reste, retirer } = bulleSur(tete, "Fatima", texte);
  // lettre à lettre (d'un coup si les animations sont réduites)
  let k = 0, ecrire = 0;
  if (reduit) { dit.textContent = texte; reste.textContent = ""; }
  else {
    trousseau.parle(true);
    ecrire = setInterval(() => {
      dit.textContent = texte.slice(0, ++k);
      reste.textContent = texte.slice(k);
      if (k >= texte.length) { clearInterval(ecrire); trousseau.parle(false); }
    }, 38);
  }
  enTrainDeParler = true;
  let fini = false;
  const fermer = () => {
    if (fini) return;
    fini = true; enTrainDeParler = false; derniereAction = Date.now();
    clearInterval(ecrire); trousseau.parle(false);
    removeEventListener("pointerdown", fermer, true);
    retirer();
  };
  addEventListener("pointerdown", fermer, true);
  setTimeout(fermer, 7000);
}

// le sommaire : tous les projets, même ceux qui n'ont pas de porte-clé
// Chaque fiche : juste le nom du projet (son choix : pas d'image).
// Les onglets vont par 3, côte à côte ; au-delà, en rangées comme dans un
// classeur : chaque rangée de derrière dépasse un peu plus haut.
const RANGEES = Math.ceil(P.liste.length / 3);
P.liste.forEach((p, k) => {
  const li = el("li");
  li.style.setProperty("--x", `${(k % 3) * 34}%`);
  li.style.top = `${27 - (RANGEES - 1 - Math.floor(k / 3)) * 8.5}%`;
  const b = el("button");
  b.type = "button";
  b.append(el("span", "sommaire-nom", p.titre.replaceAll("_", "_\u200b"))); // coupable après « _ »
  // au clavier (Entrée, Espace) : le projet s'ouvre tout de suite ; à la
  // souris et au doigt, il faut tirer la fiche (tirerFiche)
  b.addEventListener("click", (e) => { if (e.detail === 0) ouvrirProjet(P.liste.indexOf(p)); });
  tirerFiche(li, b, () => ouvrirProjet(P.liste.indexOf(p)));
  li.append(b);
  document.getElementById("sommaire").append(li);
});
// les liens « Projets » du menu mènent au sommaire, sous le trousseau
document.querySelectorAll('a[href="#projets"]').forEach((a) => a.addEventListener("click", (e) => {
  e.preventDefault();
  if (fichesOuvertes) rangerFiches(); else sortirFiches();
}));

/* ---------- Son petit logo, en haut à gauche ---------- */
const yeux = document.getElementById("yeux");
const irisLogo = yeux.querySelectorAll(".iris");
const regardLogo = { x: 0, y: 0 };
const pointeur = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => { pointeur.x = e.clientX; pointeur.y = e.clientY; }, { passive: true });
if (!reduit) {
  const cligner = () => {
    yeux.classList.add("cligne");
    setTimeout(() => yeux.classList.remove("cligne"), 200);
    setTimeout(cligner, 2500 + Math.random() * 3500);
  };
  setTimeout(cligner, 2000);
  // la carte ne pivote (et montre « Fatima Zayani ») qu'au survol : CSS
}
function majLogo(r) {
  // direction de la souris vue depuis les yeux, pupilles décalées d'au plus 3 unités
  const dx = pointeur.x - (r.left + r.width / 2), dy = pointeur.y - (r.top + r.height * 0.68);
  const d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, d / 220);
  regardLogo.x += ((dx / d) * 3.2 * k - regardLogo.x) * 0.2;
  regardLogo.y += ((dy / d) * 2.2 * k - regardLogo.y) * 0.2;
  irisLogo.forEach((g) => g.setAttribute("transform", `translate(${regardLogo.x.toFixed(2)} ${regardLogo.y.toFixed(2)})`));
}

window.addEventListener("resize", () => { if (trousseau) trousseau.redimensionner(); });

/* ---------- Les volets : À propos et Contact ----------
   La page ne défile pas : les liens #apropos et #contact (menu, porte-clés)
   ouvrent un volet par-dessus l'accueil ; ✕, Échap ou le logo le ferment. */
const volets = {
  apropos: document.getElementById("apropos"), contact: document.getElementById("contact"), github: document.getElementById("github"),
  cv: document.getElementById("cv"), projet: document.getElementById("projet"),
};
let voletOuvert = null, avantVolet = null;
// secouer le téléphone : le trousseau bouge
if (!reduit) ecouterSecousses((ax, ay) => trousseau?.secouer(ax, ay));
function ouvrirVolet(id) {
  if (!volets[id] || voletOuvert === id) return;
  aTouche = true; // on a trouvé comment naviguer : elle n'a plus besoin de le dire
  rangerFiches(false, id !== "projet"); // vers un projet : le dossier reste seul
  if (voletOuvert) fermerVolet(true);
  else avantVolet = document.activeElement;
  voletOuvert = id;
  const v = volets[id];
  document.documentElement.classList.add("volet-ouvert"); // ne reste que le logo
  // un volet « de côté » : on garde son porte-clé, les autres se décrochent
  // (À propos : son coin prend toute la place au milieu, le trousseau s'efface)
  const garde = id === "apropos" ? -1 : breloques.findIndex((b) => b.volet === id);
  document.documentElement.classList.toggle("trousseau-cache", id === "apropos");
  if (garde >= 0) {
    document.documentElement.classList.add("trousseau-de-cote");
    trousseau?.decrocher(garde);
  }
  if (id === "github") remplirGithub();
  if (id === "cv") remplirCV();
  v.inert = false;
  v.scrollTop = 0;
  v.classList.add("ouvert");
  v.querySelector("[data-fermer]").focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
  reveiller();
}
function fermerVolet(remplace) {
  if (!voletOuvert) return;
  reposerObjet(true);
  fermerLoupe(true);
  const v = volets[voletOuvert];
  if (document.documentElement.classList.contains("trousseau-de-cote")) {
    // tout revient : le trousseau au milieu, les porte-clés retombent
    document.documentElement.classList.remove("trousseau-de-cote");
    trousseau?.raccrocher();
  }
  document.documentElement.classList.remove("trousseau-cache");
  v.classList.remove("ouvert");
  v.inert = true;
  voletOuvert = null;
  if (!remplace) document.documentElement.classList.remove("volet-ouvert");
  if (!remplace) {
    history.replaceState(null, "", location.pathname + location.search);
    avantVolet?.focus?.({ preventScroll: true });
  }
  reveiller();
}
document.addEventListener("click", (e) => {
  if (e.defaultPrevented) return;
  if (e.target.closest("[data-fermer]")) { fermerVolet(); return; }
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href").slice(1);
  if (volets[id]) { e.preventDefault(); ouvrirVolet(id); }
  else if (id === "haut") { e.preventDefault(); fermerVolet(); }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && voletOuvert) fermerVolet();
});

/* ---------- Le volet GitHub ----------
   Les dépôts choisis (js/github.js), puis, si l'API publique de GitHub
   répond, le nombre de dépôts et la part de chaque langage. */
let githubRempli = false;
function remplirGithub() {
  if (githubRempli) return;
  githubRempli = true;
  const profil = `https://github.com/${GH.pseudo}`;
  document.getElementById("github-intro").textContent = GH.intro || "";
  document.getElementById("github-tout").href = profil;
  const liste = document.getElementById("github-depots");
  (GH.depots || []).forEach((d) => {
    const a = el("a");
    a.href = `${profil}/${d.depot}`;
    a.target = "_blank"; a.rel = "noopener";
    a.append(el("span", "nom", d.titre), el("span", "techno", d.techno || ""), el("span", "resume", d.resume || ""));
    const li = el("li");
    li.append(a);
    liste.append(li);
  });
  const chiffres = document.getElementById("github-chiffres");
  const chiffre = (valeur, libelle) => {
    const bloc = el("div");
    bloc.append(el("dt", "", libelle), el("dd", "", String(valeur)));
    chiffres.append(bloc);
  };
  fetch(`https://api.github.com/users/${GH.pseudo}/repos?per_page=100`)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((depots) => {
      const siens = depots.filter((d) => !d.fork);
      const parLangage = {};
      siens.forEach((d) => { if (d.language) parLangage[d.language] = (parLangage[d.language] || 0) + 1; });
      const tries = Object.entries(parLangage).sort((a, b) => b[1] - a[1]);
      chiffre(siens.length, "Dépôts");
      chiffre(tries.length, "Langages");
      // les 4 premiers langages, le reste regroupé : une liste à pointillés
      // (nom … part), le premier en corail
      const total = tries.reduce((t, [, n]) => t + n, 0) || 1;
      const tete = tries.slice(0, 4), reste = tries.slice(4).reduce((t, [, n]) => t + n, 0);
      if (reste) tete.push(["Autres", reste]);
      const liste = el("ol");
      tete.forEach(([nom, n]) => {
        const li = el("li");
        li.append(el("span", "nom", nom), el("span", "points"), el("span", "part", `${Math.round((n / total) * 100)} %`));
        liste.append(li);
      });
      document.getElementById("github-langages").append(liste);
    })
    .catch(() => { /* hors ligne ou limite de l'API : la liste suffit */ });
}

/* ---------- Le volet CV ---------- */
let cvRempli = false;
function remplirCV() {
  if (cvRempli || !CV) return;
  cvRempli = true;
  document.getElementById("cv-sous-titre").textContent = [CV.titre, CV.ville].filter(Boolean).join(" · ");
  document.getElementById("cv-telecharger").href = CV.pdf;
  rendreCV(document.getElementById("cv-contenu"), CV);
}

/* ---------- Boucle d'animation ---------- */

// La boucle ne tourne que pendant un court moment après un geste (souris,
// volet) : le logo suit la souris, la colonne suit le volet ouvert
const REPOS = 1500;
let derniereActivite = performance.now();
let enCours = false;
function reveiller() {
  derniereActivite = performance.now();
  if (enCours) return;
  enCours = true;
  requestAnimationFrame(image);
}
["pointermove", "resize"].forEach((type) => window.addEventListener(type, reveiller, { passive: true }));

function image() {
  majLogo(yeux.getBoundingClientRect());
  // la colonne : ses mots selon le volet ouvert, ou ceux du porte-clé survolé
  if (voletOuvert) majColonne(voletOuvert);
  else majColonne(survole >= 0 ? breloques[survole].section : "accueil");

  if (performance.now() - derniereActivite < REPOS) requestAnimationFrame(image);
  else enCours = false;
}
reveiller();

// arrivée directe sur #apropos, #contact… : le volet est déjà ouvert
if (location.hash === "#projet") ouvrirProjet(0);
else if (volets[location.hash.slice(1)]) ouvrirVolet(location.hash.slice(1));
