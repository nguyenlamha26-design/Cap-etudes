/* Images de la simulation : personnages articulés, rue et intérieurs rendus en 3D dans Blender (outils/vie3d.py, img/vie/).
   Les corps sont en « argile blanche » : la page les teinte selon la peau et les vêtements choisis. */
(function () {
  const PEAUX = ["#f9dcc4", "#eab68c", "#c98b5e", "#8f5b3c", "#5b3825"];
  const COIFFURES = { court: "Court", long: "Long", boucle: "Bouclé", chignon: "Chignon", rase: "Rasé", afro: "Afro" };
  const TEINTES = ["#2a1c13", "#5b3a22", "#a8743a", "#e3c272", "#b4442a", "#45407e"];
  const CHANDAILS = ["#4f86ec", "#ec5f8a", "#2fae78", "#f2a024", "#8b5cf6", "#2e3a50", "#e4572e", "#14b8c4"];
  const LOOK_DEFAUT = { peau: 1, coiffure: "court", teinte: 0, chandail: 0 };

  function assombrir(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * (1 - k))).join(",")})`;
  }

  /* ---------- Images ---------- */
  const DIR = "img/vie/";
  const PIECES = ["bras", "avant", "ouverte", "manche", "cuisse", "jambe", "short", "pied", "patin", "torse", "torsef", "bassin"], NB_CORPS = 14;
  const HUMEURS = ["neutre", "joie", "effort", "surprise", "triste", "concentre", "clin"];
  const PLUS = ["lunettes", "barbe", "moustache", "casquette"];
  const VIDE = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  const atlas = {}, urls = new Map();
  function charger(nom) {
    if (atlas[nom]) return atlas[nom];
    const im = atlas[nom] = new Image();
    im.onload = () => document.querySelectorAll(`image[data-a="${nom}"]`).forEach((el) => el.setAttribute("href", morceau(nom, Number(el.dataset.i), el.dataset.c, el.dataset.c2)));
    im.src = DIR + nom + ".webp";
    return im;
  }
  /* Une case d'un atlas, teintée au besoin (c : couleur ; c2 : couleur du bas de la pièce, pour la main au bout de la manche). */
  function morceau(nom, i, c = "", c2 = "") {
    const cle = nom + i + c + c2;
    if (urls.has(cle)) return urls.get(cle);
    const im = charger(nom);
    if (!im.complete || !im.naturalWidth) return VIDE;
    const n = nom === "corps" ? NB_CORPS : nom.startsWith("tete") ? HUMEURS.length : nom === "plus" ? PLUS.length : TEINTES.length;
    const w = im.naturalWidth / n, h = im.naturalHeight, t = document.createElement("canvas"), g = t.getContext("2d");
    t.width = Math.round(w); t.height = h;
    const image = () => g.drawImage(im, i * w, 0, w, h, 0, 0, t.width, h);
    image();
    if (c) {
      g.globalCompositeOperation = "multiply"; g.fillStyle = c; g.fillRect(0, 0, t.width, c2 ? h * 0.685 : h);
      if (c2) { g.fillStyle = c2; g.fillRect(0, h * 0.685, t.width, h); }
      g.globalCompositeOperation = "destination-in"; image();
    }
    const u = t.toDataURL("image/webp", 0.92);
    urls.set(cle, u);
    return u;
  }
  const img = (nom, i, x, y, w, h, c = "", c2 = "", cls = "") => `<image ${cls ? `class="${cls}"` : ""} data-a="${nom}" data-i="${i}" data-c="${c}" data-c2="${c2}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="none" href="${morceau(nom, i, c, c2)}"/>`;

  /* ---------- Personnage ---------- */
  const R = 22, E = 41;                                    // rayon de la tête, épaisseur du corps
  /* Corps tourné vers la droite. Pieds à (0,0), tête vers y = -111. Os : hanche, genou, cheville ; épaule, coude, main. */
  function perso(look, o = {}) {
    look = Object.assign({}, LOOK_DEFAUT, look || {});
    const ip = PEAUX[look.peau] ? look.peau : 1, peau = PEAUX[ip], it = TEINTES[look.teinte] ? look.teinte : 0;
    const ch = o.sarrau ? "#ffffff" : o.chandail || CHANDAILS[look.chandail] || CHANDAILS[0], pant = o.pantalon || "#3f5078";
    const os = (nom, x, y, L, c, c2, e = E) => img("corps", PIECES.indexOf(nom), x - 0.8 * e, y - 0.45 * L, 1.6 * e, 2 * L, c, c2);
    const bras = (cls, c, p) => `<g class="p-b${cls}">${os("bras", 0, -84, 17, c)}<g class="p-c${cls}">${os("avant", 0, -67, 17, c, p)}</g></g>`;
    const jambe = (cls, c, s) => `<g class="p-j${cls}">${os("cuisse", 0, -47, 18, c)}<g class="p-g${cls}">${os("jambe", 0, -29, 19, c)}${img("corps", 7, -0.8 * 25 + 1, -11 - 0.83 * 25, 40, 50, s)}</g></g>`;
    const d = R * 3.4, couche = (nom, i, cls) => img(nom, i, -d / 2, -d * 0.553, d, d, "", "", cls);
    return `<g class="p-corps">
      ${bras("g", assombrir(ch, 0.22), assombrir(peau, 0.18))}
      ${jambe("g", assombrir(pant, 0.22), "#c9ccd6")}
      ${o.sac === false ? "" : img("corps", 11, -31, -101, 30, 62, o.sacCouleur || "#dd6a52")}
      ${jambe("d", pant, "#ffffff")}
      ${img("corps", 11, -0.8 * E, -47 - 1.0 * E, 1.6 * E, 2 * E, o.sarrau ? "#ffffff" : pant)}
      ${os("torse", 0, -91, 45, ch, "", 47)}
      ${o.tablier ? `<path d="M-3,-80 Q5,-83 11,-79 L12.5,-46 Q12,-34 4,-33 L-6,-34 Q-8,-46 -7,-58 Z" fill="${o.tablier}"/><path d="M-7,-60 Q3,-56 12,-60" stroke="rgba(0,0,0,.14)" stroke-width="1.4" fill="none"/>` : ""}
      ${o.cravate ? `<path d="M5,-89 L9,-89 L11.5,-66 L8.5,-61 L5,-66 Z" fill="${o.cravate}"/>` : ""}
      <g class="p-tete" transform="translate(0,-111)">
        ${couche("tete" + ip, 0, "p-visage")}
        ${o.barbe ? couche("plus", 1) : ""}${o.moustache ? couche("plus", 2) : ""}
        ${couche("ch-" + (COIFFURES[look.coiffure] ? look.coiffure : "court"), it)}
        ${o.lunettes ? couche("plus", 0) : ""}${o.casquette ? couche("plus", 3) : ""}
      </g>
      ${bras("d", ch, peau)}
    </g>`;
  }

  /* Prépare les éléments d'un personnage pour l'animer sans les rechercher à chaque image. */
  function lier(g) {
    if (!g) return null;
    const q = (s) => g.querySelector(s);
    return { g, corps: q(".p-corps"), jg: q(".p-jg"), jd: q(".p-jd"), gg: q(".p-gg"), gd: q(".p-gd"), bg: q(".p-bg"), bd: q(".p-bd"), cg: q(".p-cg"), cd: q(".p-cd"), tete: q(".p-tete"), visage: q(".p-visage"), humeur: -1, phase: Math.random() * 6 };
  }

  /* Pose d'un personnage à l'instant t (secondes). Angles en degrés : hanche (j), genou (g), épaule (b), coude (c). */
  function poser(r, pose, t, humeur = "content") {
    if (!r) return;
    t += r.phase;
    const S = Math.sin, C = Math.cos, up = (x) => Math.max(0, x);
    let jg = 0, jd = 0, gg = 0, gd = 0, bg = 0, bd = 0, cg = -8, cd = -8, dy = 0, rot = 0, tete = 0;
    const assis = () => { jg = -86; jd = -82; gg = 86; gd = 80; dy = 16; };
    switch (pose) {
      case "marche": { const p = t * 8; jg = 27 * S(p) - 4; jd = -27 * S(p) - 4; gg = 6 + 44 * up(-C(p)); gd = 6 + 44 * up(C(p)); bg = -26 * S(p); bd = 26 * S(p); cg = -22 - 14 * up(S(p)); cd = -22 - 14 * up(-S(p)); dy = -Math.abs(C(p)) * 2.6 + 1.5; rot = 2; tete = -1 + S(p * 2) * 1.2; break; }
      case "court": { const p = t * 13; jg = 42 * S(p) - 14; jd = -42 * S(p) - 14; gg = 14 + 80 * up(-C(p)); gd = 14 + 80 * up(C(p)); bg = -46 * S(p) + 8; bd = 46 * S(p) + 8; cg = cd = -82; dy = -Math.abs(C(p)) * 6; rot = 8; tete = -5; break; }
      case "assis": assis(); bg = -26; cg = -48; bd = -30 + S(t * 2) * 2; cd = -46; tete = S(t * 0.9) * 3; break;
      case "ecrit": assis(); bg = -34; cg = -66; bd = -36 + S(t * 6.5) * 2; cd = -60 + S(t * 13) * 5; rot = 5; tete = 7 + S(t * 1.1) * 2; break;
      case "lit": assis(); bg = -40; cg = -72; bd = -44; cd = -66 + S(t * 0.7) * 3; rot = 3; tete = 8 + S(t * 0.8) * 2; break;
      case "tape": assis(); bg = -40; cg = -58 + S(t * 17) * 4; bd = -44; cd = -56 + C(t * 19) * 4; rot = 3; tete = S(t * 1.3) * 2; break;
      case "rit": assis(); bg = -28; cg = -60; bd = -46 + S(t * 6) * 10; cd = -70 + S(t * 6) * 12; dy -= Math.abs(S(t * 8)) * 1.6; rot = -3; tete = -5 + S(t * 8) * 3; break;
      case "boit": { assis(); const k = 0.5 + 0.5 * S(t * 1.5); bg = -26; cg = -50; bd = -34 - 32 * k; cd = -58 - 52 * k; tete = -8 * k; break; }
      case "canape": assis(); bg = -34; cg = -80 + S(t * 5) * 3; bd = -38; cd = -84 + S(t * 7) * 5; tete = 8; break;
      case "explique": bg = -14; cg = -40; bd = -92 + S(t * 3) * 12; cd = -26 + S(t * 3 + 1) * 14; tete = -3 + S(t * 2) * 2; dy = S(t * 1.8) * 0.6; break;
      case "manip": bg = -44 + S(t * 4) * 5; cg = -48; bd = -52 + S(t * 5) * 7; cd = -46 + C(t * 5) * 8; tete = 6; break;
      case "scanne": bg = -38; cg = -50; bd = -52 + S(t * 6) * 16; cd = -38 - S(t * 6) * 10; tete = 6; break;
      case "saute": { const k = Math.abs(S(t * 4.2)); dy = -k * 30 + 5 * (1 - k); jg = -20 * (1 - k) - 6; jd = -26 * (1 - k) + 8 * k; gg = 42 * (1 - k) + 12; gd = 48 * (1 - k) + 6; bg = -60 - 85 * k; bd = -50 - 64 * k; cg = -40 + 25 * k; cd = -62 + 46 * k; tete = -8; break; }
      case "danse": { const p = t * 7; bg = -120 + 30 * S(p); bd = -72 - 26 * S(p); cg = -50; cd = -42; jg = 12 * S(p) - 6; jd = -12 * S(p) - 6; gg = 14 + 14 * up(S(p)); gd = 14 + 14 * up(-S(p)); rot = 6 * S(p); dy = -Math.abs(S(p)) * 4; tete = -4 * S(p); break; }
      case "etire": assis(); bg = -158 + 6 * S(t * 2); bd = -112 + 6 * S(t * 2); cg = -22; cd = -22; tete = -10; break;
      case "couche": bg = 6; bd = -4; cg = cd = -4; break;
      case "salue": bg = 4; bd = -96 + 5 * S(t * 4); cd = -32 + 24 * S(t * 8); tete = -2 + S(t * 4) * 2; break;
      case "joie": { const k = Math.abs(S(t * 6)); bg = -140 + 10 * S(t * 8); bd = -112 - 8 * S(t * 8); cg = cd = -18; dy = -k * 12; jg = jd = -10 * (1 - k); gg = gd = 22 * (1 - k) + 4; tete = -8; break; }
      case "telephone": bg = -8; bd = -48; cd = -100 + S(t * 5) * 3; tete = 7; break;
      default: bg = 4 + S(t * 1.8) * 2; bd = -5 - S(t * 1.8) * 2; cg = -14; cd = -16; dy = S(t * 1.8) * 0.7; tete = S(t * 0.9) * 2;
    }
    const tourner = (el, a, y) => el.setAttribute("transform", `rotate(${a.toFixed(1)} 0 ${y})`);
    tourner(r.jg, jg, -47); tourner(r.jd, jd, -47); tourner(r.gg, gg, -29); tourner(r.gd, gd, -29);
    tourner(r.bg, bg, -84); tourner(r.bd, bd, -84); tourner(r.cg, cg, -67); tourner(r.cd, cd, -67);
    r.corps.setAttribute("transform", `translate(0 ${dy.toFixed(2)}) rotate(${rot.toFixed(1)} 0 -47)`);
    r.tete.setAttribute("transform", `translate(0,-111) rotate(${tete.toFixed(1)} 0 18)`);
    // Visage : clignement, parole, puis humeur du moment.
    const cligne = pose === "couche" || (t % 3.4) < 0.13;
    const h = cligne ? "clin" : humeur === "parle" ? (S(t * 11) > 0.1 ? "joie" : "neutre") : ["rit", "joie", "danse", "saute"].includes(pose) ? "joie" : { triste: "triste", neutre: "concentre", surprise: "surprise" }[humeur] || "neutre";
    const n = HUMEURS.indexOf(h);
    if (n !== r.humeur && r.visage) { r.humeur = n; r.visage.dataset.i = n; r.visage.setAttribute("href", morceau(r.visage.dataset.a, n)); }
  }

  /* ---------- Rue ---------- */
  const MONDE = { largeur: 1500, sol: 300 };
  const LIEUX_X = { maison: 150, campus: 470, sorties: 820, sport: 1070, travail: 1340 };

  const lum = (x, y, w, h) => `<rect class="lum" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#ffd56b"/>`;
  const texte = (x, y, t, taille, couleur = "#fff") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${taille}" font-weight="800" fill="${couleur}" font-family="system-ui, sans-serif">${t}</text>`;
  /* Image posée par rapport au pied du bâtiment : mêmes cadres que dans outils/vie3d.py. */
  const CADRES = { maison: [-105, -215, 210, 225], campus: [-200, -265, 460, 285], cafeR: [-100, -190, 200, 205], gymR: [-110, -150, 220, 165], magasin: [-105, -165, 210, 180], arbre: [-48, -128, 96, 138], lampadaire: [-15, -108, 45, 115], auto: [-50, -45, 100, 54], bus: [-72, -62, 144, 72], nuage: [-45, -35, 90, 60], ballon: [-16, -29, 32, 32], reveil: [-22, -42, 44, 46] };
  const fichier = (nom, x, y, w, h, plus = "") => `<image href="${DIR}${nom}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" ${plus}/>`;
  const objet = (nom, cadre = nom) => fichier(nom, ...CADRES[cadre]);
  const batir = (x, nom, cadre, lumieres = "") => `<g transform="translate(${x},${MONDE.sol})">${objet(nom, cadre)}${lumieres}</g>`;
  const arbre = (x, saison, i) => batir(x, "arbre-" + ({ hiver: "hiver", novembre: "novembre", ete: "ete" }[saison] || (i % 2 ? "automne1" : "automne2")), "arbre");
  const lampe = (x) => `<g transform="translate(${x},${MONDE.sol})"><circle class="halo" cx="12" cy="-92" r="46" fill="url(#halo)"/>${objet("lampadaire")}</g>`;

  function rue(niveau, saison) {
    const hiver = saison === "hiver" ? "-h" : "", uni = niveau === "uni" ? "uni" : "cegep", relief = ["ete", "automne", "novembre", "hiver"].includes(saison) ? saison : "ete";
    const arbres = [310, 640, 950, 1200, 1460].map((x, i) => arbre(x, saison, i)).join("");
    const lampes = [60, 300, 660, 940, 1210, 1450].map(lampe).join("");
    return `
      <defs>
        <linearGradient id="ciel-g" x1="0" y1="0" x2="0" y2="1"><stop id="ciel-h" offset="0" stop-color="#5fb4ea"/><stop id="ciel-b" offset="1" stop-color="#c4e8fb"/></linearGradient>
        <linearGradient id="nuit-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1238" stop-opacity=".3"/><stop offset=".35" stop-color="#0b1238"/></linearGradient>
        <radialGradient id="halo"><stop offset="0" stop-color="#ffd987" stop-opacity=".7"/><stop offset="1" stop-color="#ffd987" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="fixe">
        <rect id="ciel" x="-50" y="-50" width="3000" height="500" fill="url(#ciel-g)"/>
        <g id="etoiles">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 2400}" cy="${(i * 53) % 170}" r="${i % 3 ? 1.2 : 2}" fill="#fff"/>`).join("")}</g>
        <g id="soleil"><circle r="40" fill="#ffd23f" opacity=".25"/><circle r="26" fill="#ffd23f"/></g>
        <g id="lune"><circle r="20" fill="#f3f0dc"/><circle cx="-6" cy="-4" r="4" fill="#ddd8bd"/><circle cx="6" cy="6" r="3" fill="#ddd8bd"/></g>
      </g>
      <g id="nuages">${[[100, 60, 1], [520, 40, 0.8], [900, 75, 1.2], [1300, 50, 0.9]].map(([x, y, k]) => `<g transform="translate(${x},${y}) scale(${k * 1.35})" class="nuage-svg">${objet("nuage")}</g>`).join("")}</g>
      <g id="collines">${[-1200, 0, 1200, 2400].map((x) => fichier("collines-" + relief, x, 150, 1201, 170)).join("")}</g>
      <g id="monde">
        ${arbres}
        ${batir(LIEUX_X.maison, "maison" + hiver, "maison", lum(-58, -88, 30, 34) + lum(28, -88, 30, 34))}
        ${batir(LIEUX_X.campus, "campus-" + uni + hiver, "campus", [-150, 150].map((x) => lum(x - 14, -128, 28, 32) + lum(x - 14, -76, 28, 32)).join("") + [-88, -44, 44, 88].map((x) => lum(x - 11, -122, 22, 32) + lum(x - 11, -72, 22, 32)).join(""))}
        ${batir(LIEUX_X.sorties, "cafeR" + hiver, "cafeR", lum(-68, -80, 82, 58))}${batir(LIEUX_X.sport, "gymR" + hiver, "gymR", lum(-80, -90, 56, 42) + lum(24, -90, 56, 42))}${batir(LIEUX_X.travail, "magasin-" + uni + hiver, "magasin", lum(-74, -66, 86, 50))}
        ${[-500, 0, 500, 1000, 1500].map((x) => fichier("sol" + hiver, x, MONDE.sol, 501, 110)).join("")}
        ${lampes}
      </g>
      <rect id="voile" x="-500" y="0" width="3000" height="490" fill="url(#nuit-g)" opacity="0" pointer-events="none"/>
      <g id="lumieres"></g>
      <g id="avant-scene"><g id="vehicules"></g><g id="ext-joueur"></g></g>`;
  }

  const vehicule = (type) => objet(type === "bus" ? "bus" : "auto" + Math.floor(Math.random() * 4), type === "bus" ? "bus" : "auto");

  /* ---------- Intérieurs (cadre 1000 × 380) ---------- */
  /* Fond du lieu ; le ciel, dessiné derrière, se voit par les fenêtres transparentes. */
  const fond = (nom) => `<rect x="0" y="0" width="1000" height="310" fill="url(#ciel-int)"/>${fichier(nom, 0, 0, 1000, 380)}`;
  const devant = (nom) => fichier(nom + "-av", 0, 0, 1000, 380);   // meubles qui passent devant les personnages
  const ombre = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y - 1}" rx="${26 * k}" ry="${5 * k}" fill="rgba(20,14,30,.22)"/>`;
  const pnjG = (cle, x, y, k, pose, look, o, flip) => `<g class="pnj" data-pose="${pose}" data-cle="${cle}" transform="translate(${x},${y}) scale(${flip ? -k : k},${k})">${perso(look, o)}</g>`;
  const joueurG = (x, y, k, flip) => `<g id="int-joueur" transform="translate(${x},${y}) scale(${flip ? -k : k},${k})"></g>`;
  const defsInt = `<defs><linearGradient id="ciel-int" x1="0" y1="0" x2="0" y2="1"><stop id="cint-h" offset="0" stop-color="#5fb4ea"/><stop id="cint-b" offset="1" stop-color="#c4e8fb"/></linearGradient><radialGradient id="lampe-int"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>`;

  /* Chaque intérieur retourne son dessin et la pose du joueur : { svg, joueur: { pose } }. */
  function interieur(type, o) {
    const P = o.pnj || {};
    const L = (k) => (P[k] ? P[k].look : {});
    const O = (k) => (P[k] ? P[k].o || {} : {});
    switch (type) {
      case "classe":
      case "examen": {
        const ex = type === "examen";
        const tableau = ex ? `${texte(540, 125, "EXAMEN", 34, "#f4f4e8")}${texte(540, 165, "Silence, s.v.p. · 3 heures", 18, "#d8e8d0")}`
          : `${texte(540, 108, o.titre || "Cours", 22, "#f4f4e8")}${texte(540, 148, o.formule || "f(x) = 2x + 3", 26, "#d8e8d0")}<path d="M380,174 q40,-20 80,0 t80,0" stroke="#d8e8d0" stroke-width="3" fill="none"/>`;
        return { svg: `${defsInt}${fond("classe")}${tableau}
          <path class="aiguille" d="M840,60 L840,47" stroke="#333" stroke-width="2.6" stroke-linecap="round"/><path d="M840,60 L850,60" stroke="#333" stroke-width="2.6" stroke-linecap="round"/>
          ${ex ? "" : ombre(820, 312, 1.15) + pnjG("prof", 820, 312, 1.15, "explique", L("prof"), O("prof"), true)}
          ${pnjG("c1", 150, 352, 1.05, "ecrit", { peau: 3, coiffure: "long", teinte: 1, chandail: 2 }, { sac: false })}
          ${pnjG("c2", 640, 352, 1.05, ex ? "ecrit" : "assis", { peau: 0, coiffure: "boucle", teinte: 4, chandail: 3 }, { sac: false })}
          ${joueurG(390, 360, 1.12)}${devant("classe")}`, joueur: { pose: "ecrit", o: { sac: false } } };
      }
      case "info":
        return { svg: `${defsInt}${fond("info")}
          ${[160, 420, 680].map((x) => [0, 1, 2, 3, 4].map((k) => `<rect class="code" x="${x - 46 + (k % 2) * 10}" y="${170 + k * 11}" width="${30 + ((k * 17 + x) % 40)}" height="4.5" rx="2" fill="${["#5fe1a0", "#7aa7ff", "#ffcf5c", "#ff7aa8", "#5fe1a0"][k]}"/>`).join("")).join("")}
          ${pnjG("c1", 150, 352, 1.05, "tape", { peau: 2, coiffure: "rase", teinte: 0, chandail: 5 }, { sac: false, lunettes: true })}
          ${ombre(760, 318, 1.12)}${pnjG("prof", 760, 318, 1.12, "explique", L("prof"), O("prof"), true)}
          ${joueurG(410, 360, 1.12)}`, joueur: { pose: "tape", o: { sac: false } } };
      case "labo":
        return { svg: `${defsInt}${fond("labo")}
          ${joueurG(420, 316, 1.22)}
          ${pnjG("c1", 740, 314, 1.16, "manip", { peau: 4, coiffure: "chignon", teinte: 0, chandail: 4 }, { sac: false, sarrau: true, lunettes: true }, true)}
          ${devant("labo")}
          ${[[200, "#8ff5ea"], [260, "#ffb0b0"], [600, "#d9c2ff"], [680, "#ffdca6"]].map(([x, c]) => `<circle class="bulle-labo" cx="${x}" cy="226" r="3" fill="${c}"/><circle class="bulle-labo b2" cx="${x - 5}" cy="224" r="2" fill="${c}"/>`).join("")}`, joueur: { pose: "manip", o: { sarrau: true, lunettes: true, sac: false } } };
      case "stage":
        return { svg: `${defsInt}${fond("stage")}
          <polyline class="ecg" points="572,119 600,119 609,98 619,140 628,119 668,119" fill="none" stroke="#5fe1a0" stroke-width="3"/>
          ${ombre(260, 335, 1.15)}${pnjG("prof", 260, 335, 1.15, "parle", L("prof"), Object.assign({}, O("prof"), { sarrau: true }))}
          ${ombre(430, 340, 1.18)}${joueurG(430, 340, 1.18)}`, joueur: { pose: "debout", o: { chandail: "#14b8c4", sac: false } } };
      case "biblio":
        return { svg: `${defsInt}${fichier("biblio", 0, 0, 1000, 380)}${joueurG(330, 360, 1.12)}
          ${pnjG("c1", 700, 360, 1.1, "lit", { peau: 2, coiffure: "afro", teinte: 0, chandail: 6 }, { sac: false }, true)}
          ${devant("biblio")}<ellipse class="lum" cx="520" cy="262" rx="62" ry="40" fill="url(#lampe-int)"/>`, joueur: { pose: "ecrit", o: { sac: false } } };
      case "chambre": {
        const act = o.act;
        const joueur = act === "dodo" ? `<g id="int-joueur" transform="translate(752,270) rotate(-90) scale(1.05)"></g>${devant("chambre")}`
          : act === "reveil" ? joueurG(690, 344, 1.1) : act === "loisir" ? joueurG(730, 344, 1.1) : joueurG(220, 360, 1.12);
        const reveil = act === "reveil" ? `<g transform="translate(507,241)"><g class="reveil">${objet("reveil")}</g></g>` : "";
        const visite = (cle) => ombre(470, 344, 1.12) + pnjG(cle, 470, 344, 1.12, "parle", L(cle), O(cle));
        return { svg: `${defsInt}${fond("chambre")}<rect x="174" y="195" width="82" height="46" fill="#8fd0ff" class="ecran"/>${reveil}${joueur}${o.parent ? visite("parent") : ""}${o.coloc ? visite("jade") : ""}`,
          joueur: { pose: act === "dodo" ? "couche" : act === "reveil" ? "etire" : act === "loisir" ? "canape" : "ecrit", o: { sac: false } } };
      }
      case "cafe":
        return { svg: `${defsInt}${fichier("cafe", 0, 0, 1000, 380)}
          ${pnjG("ami1", 520, 354, 1.1, "rit", L("maya"), Object.assign({}, O("maya"), { sac: false }))}
          ${pnjG("ami2", 820, 354, 1.1, "boit", L("felix"), Object.assign({}, O("felix"), { sac: false }), true)}
          ${joueurG(668, 354, 1.12)}${devant("cafe")}
          ${[600, 680, 750].map((x) => `<path class="vapeur" d="M${x - 3},270 q4,-7 0,-14 M${x + 4},270 q4,-7 0,-14" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`).join("")}`, joueur: { pose: "rit", o: { sac: false } } };
      case "gym":
        return { svg: `${defsInt}${fichier("gym", 0, 0, 1000, 380)}
          ${ombre(260, 336, 1.1)}${pnjG("ami2", 260, 336, 1.1, "court", L("felix"), Object.assign({}, O("felix"), { sac: false }))}
          ${ombre(560, 344, 1.18)}${joueurG(560, 344, 1.18)}
          <g id="ballon">${fichier("ballon", -16, -16, 32, 32)}</g>`, joueur: { pose: "saute", o: { sac: false } } };
      case "travail":
        return { svg: `${defsInt}${fichier("travail", 0, 0, 1000, 380)}
          ${ombre(930, 336, 1.12)}${pnjG("patron", 930, 336, 1.12, "debout", L("patron"), O("patron"), true)}
          ${joueurG(690, 310, 1.22, true)}${devant("travail")}
          <rect class="produit" x="700" y="220" width="22" height="14" rx="3" fill="#f2a024"/>
          ${ombre(330, 356, 1.18)}${pnjG("client", 330, 356, 1.18, "salue", { peau: 3, coiffure: "chignon", teinte: 2, chandail: 7 }, { sacCouleur: "#2fae78" })}`, joueur: { pose: "scanne", o: { tablier: "#2f8f5b", sac: false } } };
      default:
        return { svg: `${defsInt}${fond("classe")}${joueurG(500, 340, 1.2)}`, joueur: { pose: "debout" } };
    }
  }

  /* Charge d'avance les lieux et les visages, une fois la page calme, pour que les scènes s'affichent sans attente. */
  const LIEUX3D = ["classe", "classe-av", "chambre", "chambre-av", "cafe", "cafe-av", "biblio", "biblio-av", "travail", "travail-av", "gym", "info", "labo", "labo-av", "stage"];
  let precharge = false;
  function precharger() {
    if (precharge) return;
    precharge = true;
    setTimeout(() => {
      ["corps", "plus", ...PEAUX.map((_, k) => "tete" + k), ...Object.keys(COIFFURES).map((k) => "ch-" + k)].forEach(charger);
      LIEUX3D.forEach((n) => { new Image().src = DIR + n + ".webp"; });
    }, 800);
  }

  window.VIEART = { PEAUX, COIFFURES, TEINTES, CHANDAILS, LOOK_DEFAUT, perso, lier, poser, rue, vehicule, interieur, precharger, MONDE, LIEUX_X };
})();
