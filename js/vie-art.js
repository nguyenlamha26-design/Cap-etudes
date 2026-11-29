/* Dessins de la simulation (SVG) : personnage articulé et ses poses, personnages non joueurs,
   rue avec bâtiments, et intérieurs (classe, labo, bibliothèque, chambre, café, gym, travail, stage). */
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

  /* ---------- Personnage ---------- */
  function cheveux(style, c) {
    const frange = `<path d="M-19,3 C-21,-19 3,-28 17,-13 C19.5,-10 19.5,-7 18.5,-4 C11,-10 1,-11 -6,-7 C-10,-4 -12,0 -12,5 C-15,4 -17,4 -19,3 Z" fill="${c}"/>`;
    switch (style) {
      case "long": return { arriere: `<path d="M-19,-6 C-25,10 -23,30 -11,34 L6,34 C-1,22 -3,9 -1,-2 Z" fill="${c}"/>`, avant: frange };
      case "boucle": return { arriere: "", avant: [[-13, -9, 8.5], [-4, -16, 8.5], [6, -17, 8], [14, -11, 7], [-18, 1, 7], [-17, 10, 5.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("") };
      case "chignon": return { arriere: `<circle cx="-14" cy="-17" r="9" fill="${c}"/>`, avant: frange };
      case "rase": return { arriere: "", avant: `<path d="M-19,2 C-20,-18 4,-26 17,-12 C11,-15 -2,-16 -19,2 Z" fill="${c}" opacity=".7"/>` };
      case "afro": return { arriere: `<circle cx="-3" cy="-8" r="25" fill="${c}"/>`, avant: "" };
      default: return { arriere: "", avant: frange };
    }
  }

  /* Corps en vue de profil (regarde vers la droite). Pieds à (0,0), tête vers y = -133. */
  function perso(look, o = {}) {
    look = Object.assign({}, LOOK_DEFAUT, look || {});
    const peau = PEAUX[look.peau] || PEAUX[1];
    const ch = o.chandail || CHANDAILS[look.chandail] || CHANDAILS[0];
    const c = TEINTES[look.teinte] || look.teinte || TEINTES[0];
    const pant = o.pantalon || "#33405a";
    const hc = cheveux(look.coiffure, c);
    const bras = (cls, couleur) => `<g class="${cls}"><rect x="-4.2" y="-89" width="8.4" height="35" rx="4.2" fill="${couleur}"/><circle cx="0" cy="-53" r="4.8" fill="${peau}"/></g>`;
    const jambe = (cls, dx) => `<g class="${cls}"><rect x="${dx - 4.6}" y="-49" width="9.2" height="47" rx="4.5" fill="${pant}"/><ellipse cx="${dx + 2.5}" cy="-2.6" rx="7.6" ry="4.2" fill="#24242c"/></g>`;
    return `<g class="p-corps">
      ${o.sac === false ? "" : `<rect x="-22" y="-88" width="10" height="31" rx="4" fill="${o.sacCouleur || "#c4553f"}"/>`}
      ${bras("p-bg", assombrir(ch, 0.2))}
      ${jambe("p-jg", -4.5)}${jambe("p-jd", 4.5)}
      <rect x="-15.5" y="-93" width="31" height="49" rx="12" fill="${ch}"/>
      ${o.tablier ? `<rect x="-9" y="-80" width="22" height="38" rx="4" fill="${o.tablier}"/>` : ""}
      ${o.cravate ? `<path d="M8,-90 L12,-90 L13,-66 L10,-61 L7,-66 Z" fill="${o.cravate}"/>` : ""}
      ${o.sarrau ? `<rect x="-17" y="-93" width="34" height="56" rx="10" fill="#f4f6fb" opacity=".95"/>` : ""}
      <rect x="-4.2" y="-101" width="8.4" height="10" fill="${peau}"/>
      <g class="p-tete" transform="translate(0,-116)">
        ${hc.arriere}
        <circle r="18.5" fill="${peau}"/>
        <circle cx="-9" cy="2" r="4.2" fill="${peau}" stroke="rgba(0,0,0,.08)"/>
        ${hc.avant}
        <g class="p-yeux"><ellipse cx="3.5" cy="-1" rx="2.3" ry="3.1" fill="#1d1d2b"/><ellipse cx="11.5" cy="-1" rx="2.3" ry="3.1" fill="#1d1d2b"/>
          <circle cx="4.3" cy="-2.2" r=".8" fill="#fff"/><circle cx="12.3" cy="-2.2" r=".8" fill="#fff"/></g>
        <path d="M1,-7 L6,-7.6 M9.5,-7.6 L14,-7" stroke="${c}" stroke-width="1.6" stroke-linecap="round" class="p-sourcils"/>
        <circle cx="14" cy="6" r="3.2" fill="#ff7a8a" opacity=".32"/>
        <path class="p-bouche" d="M4,9 Q8.5,13 13,9" stroke="#5a2626" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        ${o.lunettes ? `<g fill="none" stroke="#1f1f28" stroke-width="1.5"><circle cx="3.5" cy="-1" r="4.6"/><circle cx="12" cy="-1" r="4.6"/></g>` : ""}
        ${o.barbe ? `<path d="M-7,7 Q3,25 18,6 Q13,15 4,15 Q-3,14 -7,7Z" fill="${c}"/>` : ""}
        ${o.moustache ? `<path d="M3,6.5 Q8,4 14,6.5 Q8,8 3,6.5Z" fill="${c}"/>` : ""}
        ${o.casquette ? `<path d="M-19,-6 C-18,-22 14,-24 18,-8 L30,-6 L18,-3 Z" fill="${o.casquette}"/>` : ""}
      </g>
      ${bras("p-bd", ch)}
    </g>`;
  }

  /* Prépare les éléments d'un personnage pour l'animer sans les rechercher à chaque image. */
  function lier(g) {
    if (!g) return null;
    const q = (s) => g.querySelector(s);
    return { g, corps: q(".p-corps"), jg: q(".p-jg"), jd: q(".p-jd"), bg: q(".p-bg"), bd: q(".p-bd"), tete: q(".p-tete"), yeux: q(".p-yeux"), bouche: q(".p-bouche"), phase: Math.random() * 6 };
  }

  const BOUCHES = { content: "M4,9 Q8.5,13.5 13,9", neutre: "M4.5,10 L12.5,10", triste: "M4,12 Q8.5,7 13,12", ouvert: "M5,8 Q8.5,15 12,8 Z", rire: "M3.5,8 Q8.5,17 13.5,8 Z" };

  /* Pose d'un personnage à l'instant t (secondes). */
  function poser(r, pose, t, humeur = "content") {
    if (!r) return;
    t += r.phase;
    let jg = 0, jd = 0, bg = 0, bd = 0, dy = 0, rot = 0, tete = 0;
    const s = Math.sin(t * 10);
    switch (pose) {
      case "marche": jg = 27 * s; jd = -27 * s; bg = -24 * s; bd = 24 * s; dy = -Math.abs(Math.cos(t * 10)) * 3; break;
      case "court": { const c = Math.sin(t * 15); jg = 40 * c; jd = -40 * c; bg = -45 * c - 20; bd = 45 * c - 20; dy = -Math.abs(Math.cos(t * 15)) * 6; rot = 6; break; }
      case "assis": jg = -84; jd = -80; bg = -8; bd = -14 + Math.sin(t * 2) * 3; dy = 22; break;
      case "ecrit": jg = -84; jd = -80; bg = -30; bd = -62 + Math.sin(t * 13) * 7; dy = 22; tete = 8; break;
      case "lit": jg = -84; jd = -80; bg = -58; bd = -62; dy = 22; tete = 10; break;
      case "tape": jg = -84; jd = -80; bg = -66 + Math.sin(t * 17) * 4; bd = -70 + Math.cos(t * 19) * 4; dy = 22; break;
      case "rit": jg = -84; jd = -80; bg = -10; bd = -30 + Math.sin(t * 6) * 15; dy = 22 - Math.abs(Math.sin(t * 8)) * 2; tete = -6 + Math.sin(t * 8) * 4; break;
      case "boit": jg = -84; jd = -80; bg = -8; bd = -120 + Math.sin(t * 1.5) * 25; dy = 22; break;
      case "explique": bg = 6; bd = -115 + Math.sin(t * 3) * 14; tete = -4; break;
      case "manip": bg = -55 + Math.sin(t * 4) * 6; bd = -70 + Math.sin(t * 5) * 10; break;
      case "scanne": bg = -40; bd = -70 + Math.sin(t * 9) * 22; break;
      case "saute": { const k = Math.abs(Math.sin(t * 5)); dy = -k * 30; jg = -15 * k; jd = 15 * k; bg = -160 + 15 * Math.sin(t * 5); bd = -150; break; }
      case "danse": bg = -140 + 30 * Math.sin(t * 7); bd = -60 - 50 * Math.sin(t * 7); jg = 12 * Math.sin(t * 7); jd = -12 * Math.sin(t * 7); rot = 8 * Math.sin(t * 7); dy = -Math.abs(Math.sin(t * 7)) * 4; break;
      case "etire": bg = -170 + 8 * Math.sin(t * 2); bd = -165 + 8 * Math.sin(t * 2); jg = -84; jd = -80; dy = 22; tete = -10; break;
      case "couche": jg = 0; jd = 0; bg = 8; bd = 4; break;
      case "salue": bd = -150 + 25 * Math.sin(t * 8); bg = 5; break;
      case "joie": bg = -160 + 10 * Math.sin(t * 8); bd = -160 - 10 * Math.sin(t * 8); dy = -Math.abs(Math.sin(t * 6)) * 12; break;
      case "telephone": bd = -125; bg = -40; tete = 6; break;
      default: bg = 3 + Math.sin(t * 1.8) * 3; bd = -3 - Math.sin(t * 1.8) * 3; dy = Math.sin(t * 1.8) * 0.8;
    }
    r.jg.setAttribute("transform", `rotate(${jg} -4.5 -47)`);
    r.jd.setAttribute("transform", `rotate(${jd} 4.5 -47)`);
    r.bg.setAttribute("transform", `rotate(${bg} 0 -86)`);
    r.bd.setAttribute("transform", `rotate(${bd} 0 -86)`);
    r.corps.setAttribute("transform", `translate(0 ${dy}) rotate(${rot} 0 -40)`);
    r.tete.setAttribute("transform", `translate(0,-116) rotate(${tete})`);
    // Clignement des yeux, yeux fermés pour dormir.
    const cligne = pose === "couche" || (t % 3.4) < 0.13;
    r.yeux.setAttribute("transform", cligne ? "translate(0,-1) scale(1,.12) translate(0,1)" : "");
    const parle = humeur === "parle" ? (Math.sin(t * 22) > 0 ? "ouvert" : "neutre") : pose === "rit" || pose === "joie" || pose === "danse" ? "rire" : humeur;
    const d = BOUCHES[parle] || BOUCHES.content;
    if (r.bouche.getAttribute("d") !== d) r.bouche.setAttribute("d", d);
  }

  /* ---------- Rue ---------- */
  const MONDE = { largeur: 1500, sol: 300 };
  const LIEUX_X = { maison: 150, campus: 470, sorties: 820, sport: 1070, travail: 1340 };

  const fenetre = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#bfe2ff" stroke="#fff" stroke-width="3"/><rect class="lum" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#ffd56b"/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="#fff" stroke-width="2"/>`;
  const texte = (x, y, t, taille, couleur = "#fff") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${taille}" font-weight="800" fill="${couleur}" font-family="system-ui, sans-serif">${t}</text>`;

  function maison(x) {
    return `<g transform="translate(${x},${MONDE.sol})">
      <rect x="40" y="-150" width="16" height="40" fill="#8a3b2b"/>
      <rect x="-70" y="-105" width="140" height="105" fill="#f1d5b0"/>
      <polygon points="-84,-104 0,-168 84,-104" fill="#c4553f"/><polygon points="-84,-104 0,-168 0,-160 -74,-104" fill="#a8432f"/>
      <rect x="-15" y="-58" width="30" height="58" rx="3" fill="#7b4a2b"/><circle cx="9" cy="-28" r="2.4" fill="#f2c14e"/>
      ${fenetre(-58, -88, 30, 26)}${fenetre(28, -88, 30, 26)}
      <rect x="-26" y="-2" width="52" height="4" fill="#9c8a74"/>
    </g>`;
  }
  function campus(x, niveau) {
    const cols = [-110, -66, -22, 22, 66, 110];
    return `<g transform="translate(${x},${MONDE.sol})">
      <rect x="-175" y="-150" width="350" height="150" fill="#ebe5d8"/>
      <rect x="-175" y="-150" width="350" height="10" fill="#d5ccba"/>
      ${[-150, -95, 95, 150].map((wx) => fenetre(wx - 14, -128, 28, 30) + fenetre(wx - 14, -78, 28, 30)).join("")}
      <polygon points="-135,-150 0,-205 135,-150" fill="#d9cfbd"/><polygon points="-118,-153 0,-196 118,-153" fill="#ebe5d8"/>
      <circle cx="0" cy="-170" r="13" fill="#fff" stroke="#8a7d68" stroke-width="3"/><path d="M0,-170 v-8 M0,-170 h6" stroke="#333" stroke-width="2"/>
      <rect x="-120" y="-150" width="240" height="18" fill="#3a5a8c"/>${texte(0, -136, niveau === "uni" ? "UNIVERSITÉ" : "CÉGEP", 14)}
      ${cols.map((cx) => `<rect x="${cx - 7}" y="-132" width="14" height="118" fill="#f8f4ec" stroke="#d8cfbe"/>`).join("")}
      <rect x="-24" y="-62" width="48" height="62" fill="#5b4632"/><rect x="-2" y="-62" width="4" height="62" fill="#3f2f20"/>
      <rect x="-140" y="-14" width="280" height="8" fill="#d8cfbe"/><rect x="-150" y="-6" width="300" height="6" fill="#c9bea9"/>
      <rect x="185" y="-250" width="4" height="250" fill="#888"/><rect x="189" y="-248" width="42" height="27" fill="#1f5fbf"/><path d="M189,-235 h42 M210,-248 v27" stroke="#fff" stroke-width="5"/>
    </g>`;
  }
  function cafe(x) {
    const rayures = Array.from({ length: 8 }, (_, i) => `<rect x="${-80 + i * 20}" y="-118" width="20" height="22" fill="${i % 2 ? "#fff" : "#d9483b"}"/>`).join("");
    return `<g transform="translate(${x},${MONDE.sol})">
      <rect x="-80" y="-140" width="160" height="140" fill="#b8754a"/>
      <rect x="-80" y="-140" width="160" height="22" fill="#5b3a26"/>${texte(0, -123, "CAFÉ", 15, "#ffe8c2")}
      ${rayures}<path d="M-80,-96 ${Array.from({ length: 8 }, (_, i) => `q10,10 20,0`).join(" ")}" fill="#d9483b"/>
      <rect x="-66" y="-82" width="80" height="56" rx="3" fill="#bfe2ff" stroke="#fff" stroke-width="3"/><rect class="lum" x="-66" y="-82" width="80" height="56" rx="3" fill="#ffd56b"/>
      <circle cx="-44" cy="-40" r="9" fill="#6b4a33"/><circle cx="-12" cy="-40" r="9" fill="#6b4a33"/>
      <rect x="26" y="-70" width="38" height="70" fill="#5b3a26"/><circle cx="56" cy="-35" r="2.4" fill="#f2c14e"/>
      <g transform="translate(46,-150)"><rect x="-12" y="-18" width="22" height="20" rx="4" fill="#fff"/><path d="M10,-13 q8,0 8,6 q0,6 -8,6" fill="none" stroke="#fff" stroke-width="3"/><path class="vapeur" d="M-6,-24 q4,-6 0,-12 M2,-24 q4,-6 0,-12" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>
    </g>`;
  }
  function gym(x) {
    return `<g transform="translate(${x},${MONDE.sol})">
      <rect x="-92" y="-128" width="184" height="128" fill="#8e9bb0"/>
      <rect x="-92" y="-128" width="184" height="26" fill="#e4572e"/>${texte(0, -109, "GYM", 17)}
      ${fenetre(-80, -92, 70, 40)}${fenetre(10, -92, 70, 40)}
      <rect x="-20" y="-48" width="40" height="48" fill="#3a4354"/><rect x="-1" y="-48" width="2" height="48" fill="#222"/>
      <g transform="translate(62,-30)"><rect x="-16" y="-2" width="32" height="4" fill="#333"/><rect x="-20" y="-8" width="6" height="16" rx="1" fill="#333"/><rect x="14" y="-8" width="6" height="16" rx="1" fill="#333"/></g>
    </g>`;
  }
  function magasin(x, niveau) {
    return `<g transform="translate(${x},${MONDE.sol})">
      <rect x="-86" y="-120" width="172" height="120" fill="#d7e8da"/>
      <rect x="-86" y="-120" width="172" height="24" fill="#2f8f5b"/>${texte(0, -103, niveau === "uni" ? "ÉPICERIE" : "DÉPANNEUR", 14)}
      <path d="M-90,-96 h180 l-10,16 h-160 z" fill="#3bb273"/>
      <rect x="-74" y="-74" width="88" height="56" rx="2" fill="#bfe2ff" stroke="#fff" stroke-width="3"/><rect class="lum" x="-74" y="-74" width="88" height="56" rx="2" fill="#ffd56b"/>
      ${[-64, -46, -28, -10].map((px, i) => `<rect x="${px}" y="-40" width="12" height="16" fill="${["#e4572e", "#f2a024", "#4f86ec", "#2fae78"][i]}"/>`).join("")}
      <rect x="28" y="-70" width="44" height="70" fill="#9fd0ff" stroke="#fff" stroke-width="3"/><rect x="48" y="-70" width="4" height="70" fill="#fff"/>
      <rect x="30" y="-140" width="26" height="22" rx="3" fill="#fff"/>${texte(43, -124, "24h", 11, "#e4572e")}
    </g>`;
  }
  function arbre(x, saison, i) {
    if (saison === "hiver") return `<g transform="translate(${x},${MONDE.sol})"><rect x="-4" y="-22" width="8" height="22" fill="#6b4a33"/><polygon points="0,-110 -30,-22 30,-22" fill="#2f6f4b"/><polygon points="0,-110 -14,-72 14,-72" fill="#fff"/><polygon points="-30,-22 -18,-34 18,-34 30,-22" fill="#f4f8ff"/></g>`;
    const f = { ete: ["#4caf50", "#3d9a45"], automne: i % 2 ? ["#e0772e", "#c85a22"] : ["#f2b233", "#d9902a"], novembre: ["#9b8a55", "#857446"] }[saison] || ["#4caf50", "#3d9a45"];
    return `<g transform="translate(${x},${MONDE.sol})"><rect x="-5" y="-48" width="10" height="48" fill="#6b4a33"/>
      <circle cx="0" cy="-70" r="30" fill="${f[1]}"/><circle cx="-16" cy="-58" r="20" fill="${f[0]}"/><circle cx="15" cy="-60" r="21" fill="${f[0]}"/><circle cx="2" cy="-86" r="20" fill="${f[0]}"/></g>`;
  }
  const lampe = (x) => `<g transform="translate(${x},${MONDE.sol})"><circle class="halo" cx="12" cy="-92" r="46" fill="url(#halo)"/><rect x="-2.5" y="-92" width="5" height="92" fill="#3a404d"/><path d="M0,-92 q0,-8 12,-8" stroke="#3a404d" stroke-width="4" fill="none"/><rect x="6" y="-101" width="14" height="7" rx="3" fill="#ffe7a3"/></g>`;

  function rue(niveau, saison) {
    const herbe = { ete: ["#8fd07a", "#6cbf5c"], automne: ["#b4c463", "#93a84b"], novembre: ["#a3a06d", "#88865a"], hiver: ["#f2f6fc", "#dfe7f2"] }[saison] || ["#8fd07a", "#6cbf5c"];
    const arbres = [310, 640, 950, 1200, 1460].map((x, i) => arbre(x, saison, i)).join("");
    const lampes = [60, 300, 660, 940, 1210, 1450].map(lampe).join("");
    return `
      <defs>
        <linearGradient id="ciel-g" x1="0" y1="0" x2="0" y2="1"><stop id="ciel-h" offset="0" stop-color="#5fb4ea"/><stop id="ciel-b" offset="1" stop-color="#c4e8fb"/></linearGradient>
        <radialGradient id="halo"><stop offset="0" stop-color="#ffd987" stop-opacity=".7"/><stop offset="1" stop-color="#ffd987" stop-opacity="0"/></radialGradient>
      </defs>
      <g id="fixe">
        <rect id="ciel" x="-50" y="-50" width="3000" height="500" fill="url(#ciel-g)"/>
        <g id="etoiles">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 2400}" cy="${(i * 53) % 170}" r="${i % 3 ? 1.2 : 2}" fill="#fff"/>`).join("")}</g>
        <g id="soleil"><circle r="40" fill="#ffd23f" opacity=".25"/><circle r="26" fill="#ffd23f"/></g>
        <g id="lune"><circle r="20" fill="#f3f0dc"/><circle cx="-6" cy="-4" r="4" fill="#ddd8bd"/><circle cx="6" cy="6" r="3" fill="#ddd8bd"/></g>
      </g>
      <g id="nuages">${[[100, 60, 1], [520, 40, 0.8], [900, 75, 1.2], [1300, 50, 0.9]].map(([x, y, k]) => `<g transform="translate(${x},${y}) scale(${k})" class="nuage-svg"><circle r="18" fill="#fff"/><circle cx="20" cy="4" r="14" fill="#fff"/><circle cx="-20" cy="5" r="13" fill="#fff"/><circle cx="4" cy="-10" r="14" fill="#fff"/></g>`).join("")}</g>
      <g id="collines"><path d="M-600,240 C-400,170 -200,230 0,190 C200,150 400,230 600,185 C800,145 1000,225 1200,180 C1400,140 1600,220 1800,190 C2000,160 2200,230 2400,200 L2400,320 L-600,320 Z" fill="${herbe[0]}"/>
        <path d="M-600,265 C-300,240 0,275 300,250 C600,228 900,272 1200,250 C1500,230 1800,270 2400,255 L2400,320 L-600,320Z" fill="${herbe[1]}"/></g>
      <g id="monde">
        ${arbres}
        ${maison(LIEUX_X.maison)}${campus(LIEUX_X.campus, niveau)}${cafe(LIEUX_X.sorties)}${gym(LIEUX_X.sport)}${magasin(LIEUX_X.travail, niveau)}
        ${lampes}
        <rect x="-200" y="${MONDE.sol}" width="${MONDE.largeur + 400}" height="22" fill="${saison === "hiver" ? "#e8eef6" : "#cdc6ba"}"/>
        ${Array.from({ length: 40 }, (_, i) => `<rect x="${-200 + i * 50}" y="${MONDE.sol}" width="2" height="22" fill="rgba(0,0,0,.08)"/>`).join("")}
        <rect x="-200" y="${MONDE.sol + 22}" width="${MONDE.largeur + 400}" height="80" fill="#4a4e58"/>
        ${Array.from({ length: 30 }, (_, i) => `<rect x="${-200 + i * 70}" y="${MONDE.sol + 52}" width="36" height="4" fill="#f5d76e"/>`).join("")}
        <g id="vehicules"></g>
        <g id="ext-joueur"></g>
      </g>
      <rect id="voile" x="-500" y="90" width="3000" height="400" fill="#0b1238" opacity="0" pointer-events="none"/>
      <g id="lumieres"></g>`;
  }

  function vehicule(type) {
    if (type === "bus") return `<g><rect x="-62" y="-46" width="124" height="40" rx="9" fill="#f5b301"/><rect x="-62" y="-20" width="124" height="6" fill="#1f5fbf"/>
      ${[-50, -26, -2, 22].map((x) => `<rect x="${x}" y="-40" width="18" height="15" rx="2" fill="#bfe2ff"/>`).join("")}<rect x="44" y="-40" width="14" height="26" rx="2" fill="#bfe2ff"/>
      <circle class="roue" cx="-38" cy="-6" r="9" fill="#222"/><circle class="roue" cx="38" cy="-6" r="9" fill="#222"/><circle cx="58" cy="-14" r="3" fill="#fff3a0"/></g>`;
    if (type === "velo") return `<g><circle cx="-14" cy="-10" r="10" fill="none" stroke="#222" stroke-width="3"/><circle cx="14" cy="-10" r="10" fill="none" stroke="#222" stroke-width="3"/><path d="M-14,-10 L-2,-26 L14,-10 M-2,-26 L8,-26" stroke="#e4572e" stroke-width="3" fill="none"/></g>`;
    const c = ["#e4572e", "#4f86ec", "#2fae78", "#8b5cf6"][Math.floor(Math.random() * 4)];
    return `<g><path d="M-40,-12 L-36,-26 Q-30,-34 -16,-34 L14,-34 Q24,-34 30,-24 L40,-20 L40,-8 L-40,-8 Z" fill="${c}"/>
      <path d="M-28,-26 Q-24,-31 -14,-31 L-2,-31 L-2,-24 Z M2,-31 L12,-31 Q20,-31 24,-24 L2,-24 Z" fill="#bfe2ff"/>
      <circle class="roue" cx="-24" cy="-8" r="8" fill="#222"/><circle class="roue" cx="24" cy="-8" r="8" fill="#222"/><circle cx="38" cy="-16" r="2.6" fill="#fff3a0"/></g>`;
  }

  /* ---------- Intérieurs (cadre 1000 × 380) ---------- */
  const sol = (couleur, lignes) => `<rect x="-500" y="300" width="2000" height="100" fill="${couleur}"/>${lignes ? Array.from({ length: 22 }, (_, i) => `<rect x="${-500 + i * 90}" y="300" width="2" height="100" fill="rgba(0,0,0,.08)"/>`).join("") : ""}`;
  const mur = (couleur) => `<rect x="-500" y="-20" width="2000" height="330" fill="${couleur}"/><rect x="-500" y="292" width="2000" height="10" fill="rgba(0,0,0,.12)"/>`;
  const pupitre = (x, y = 300) => `<g transform="translate(${x},${y})"><rect x="-50" y="-58" width="100" height="10" rx="3" fill="#b07b4f"/><rect x="-44" y="-48" width="6" height="48" fill="#8a5c38"/><rect x="38" y="-48" width="6" height="48" fill="#8a5c38"/><rect x="-20" y="-64" width="28" height="7" fill="#fff" transform="rotate(-6)"/></g>`;
  const chaise = (x, y = 300) => `<g transform="translate(${x},${y})"><rect x="-18" y="-30" width="36" height="6" rx="2" fill="#4a5568"/><rect x="-16" y="-24" width="4" height="24" fill="#4a5568"/><rect x="12" y="-24" width="4" height="24" fill="#4a5568"/><rect x="-20" y="-70" width="5" height="42" rx="2" fill="#4a5568"/></g>`;
  const fenetreInt = (x, y, w, h) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#ciel-int)" stroke="#fff" stroke-width="7"/><path d="M${x + w / 2},${y} v${h} M${x},${y + h / 2} h${w}" stroke="#fff" stroke-width="5"/></g>`;
  const pnjG = (cle, x, y, k, pose, look, o, flip) => `<g class="pnj" data-pose="${pose}" data-cle="${cle}" transform="translate(${x},${y}) scale(${flip ? -k : k},${k})">${perso(look, o)}</g>`;
  const joueurG = (x, y, k, flip) => `<g id="int-joueur" transform="translate(${x},${y}) scale(${flip ? -k : k},${k})"></g>`;
  const defsInt = `<defs><linearGradient id="ciel-int" x1="0" y1="0" x2="0" y2="1"><stop id="cint-h" offset="0" stop-color="#5fb4ea"/><stop id="cint-b" offset="1" stop-color="#c4e8fb"/></linearGradient></defs>`;

  /* Chaque intérieur retourne son dessin et la place du joueur : { svg, joueur: { pose } }. */
  function interieur(type, o) {
    const P = o.pnj || {};
    const L = (k) => (P[k] ? P[k].look : {});
    const O = (k) => (P[k] ? P[k].o || {} : {});
    switch (type) {
      case "classe":
      case "examen": {
        const ex = type === "examen";
        const tableau = ex ? `${texte(540, 125, "EXAMEN", 34, "#f4f4e8")}${texte(540, 165, "Silence, s.v.p. · 3 heures", 18, "#d8e8d0")}`
          : `${texte(540, 105, o.titre || "Cours", 22, "#f4f4e8")}${texte(540, 145, o.formule || "f(x) = 2x + 3", 26, "#d8e8d0")}<path d="M380,170 q40,-20 80,0 t80,0" stroke="#d8e8d0" stroke-width="3" fill="none"/>`;
        return { svg: `${defsInt}${mur("#efe6d2")}${sol("#c79f75", true)}
          ${fenetreInt(40, 60, 150, 150)}
          <rect x="330" y="60" width="420" height="150" rx="6" fill="#2f5a46" stroke="#7a5a3a" stroke-width="10"/>${tableau}
          <rect x="350" y="212" width="380" height="6" fill="#a88866"/>
          <circle cx="840" cy="60" r="22" fill="#fff" stroke="#333" stroke-width="3"/><path class="aiguille" d="M840,60 L840,46" stroke="#333" stroke-width="3"/><path d="M840,60 L850,60" stroke="#333" stroke-width="3"/>
          ${ex ? "" : pnjG("prof", 820, 300, 1.25, "explique", L("prof"), O("prof"), true)}
          ${chaise(150, 352)}${pnjG("c1", 150, 352, 1.05, ex ? "ecrit" : "ecrit", { peau: 3, coiffure: "long", teinte: 1, chandail: 2 }, { sac: false })}${pupitre(186, 352)}
          ${chaise(640, 352)}${pnjG("c2", 640, 352, 1.05, ex ? "ecrit" : "assis", { peau: 0, coiffure: "boucle", teinte: 4, chandail: 3 }, { sac: false })}${pupitre(676, 352)}
          ${chaise(390, 360)}${joueurG(390, 360, 1.18)}${pupitre(430, 360)}`, joueur: { pose: "ecrit" } };
      }
      case "labo":
      case "info": {
        if (type === "info") return { svg: `${defsInt}${mur("#e3e8f0")}${sol("#9aa3b2")}
          ${fenetreInt(820, 50, 140, 130)}
          ${[160, 420, 680].map((x) => `<g transform="translate(${x},250)"><rect x="-55" y="-90" width="110" height="70" rx="5" fill="#1d2331"/><rect x="-49" y="-84" width="98" height="58" fill="#0f1a2e"/>
            ${[0, 1, 2, 3, 4].map((k) => `<rect class="code" x="${-43 + (k % 2) * 10}" y="${-78 + k * 10}" width="${30 + ((k * 17 + x) % 40)}" height="4" rx="2" fill="${["#5fe1a0", "#7aa7ff", "#ffcf5c", "#ff7aa8", "#5fe1a0"][k]}"/>`).join("")}
            <rect x="-6" y="-20" width="12" height="16" fill="#1d2331"/></g>`).join("")}
          <rect x="40" y="244" width="920" height="12" rx="3" fill="#b0b8c6"/>
          ${chaise(160, 352)}${pnjG("c1", 160, 352, 1.05, "tape", { peau: 2, coiffure: "rase", teinte: 0, chandail: 5 }, { sac: false, lunettes: true })}
          ${chaise(420, 360)}${joueurG(420, 360, 1.15)}
          ${pnjG("prof", 760, 300, 1.15, "explique", L("prof"), O("prof"), true)}`, joueur: { pose: "tape" } };
        const fioles = [[200, "#4fd1c5"], [260, "#f56565"], [600, "#9f7aea"], [680, "#f6ad55"]].map(([x, c]) => `<g transform="translate(${x},240)"><path d="M-8,-50 L-8,-30 L-24,0 L24,0 L8,-30 L8,-50 Z" fill="rgba(255,255,255,.55)" stroke="#9fb3c8" stroke-width="2"/><path d="M-19,-9 L19,-9 L24,0 L-24,0 Z" fill="${c}"/><circle class="bulle-labo" cx="0" cy="-12" r="3" fill="${c}"/><circle class="bulle-labo b2" cx="-5" cy="-14" r="2" fill="${c}"/></g>`).join("");
        return { svg: `${defsInt}${mur("#dff1ee")}${sol("#a9b8bf")}
          ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 90 - 40}" y="0" width="2" height="292" fill="rgba(0,0,0,.05)"/>`).join("")}
          ${fenetreInt(800, 40, 150, 120)}
          <rect x="60" y="70" width="230" height="40" rx="4" fill="#fff"/><text x="175" y="97" text-anchor="middle" font-size="18" font-weight="800" fill="#2b6cb0" font-family="system-ui">⚠ Lunettes obligatoires</text>
          ${joueurG(420, 330, 1.2)}
          ${pnjG("c1", 700, 330, 1.15, "manip", { peau: 4, coiffure: "chignon", teinte: 0, chandail: 4 }, { sac: false, sarrau: true, lunettes: true }, true)}
          <rect x="80" y="240" width="840" height="20" rx="4" fill="#5a6b7b"/><rect x="100" y="260" width="800" height="70" fill="#738596"/>
          ${fioles}`, joueur: { pose: "manip", o: { sarrau: true, lunettes: true } } };
      }
      case "stage":
        return { svg: `${defsInt}${mur("#e3f2f7")}${sol("#b9c9d2")}
          ${fenetreInt(60, 50, 160, 130)}
          <rect x="560" y="80" width="120" height="80" rx="6" fill="#1d2331"/><polyline class="ecg" points="570,125 600,125 610,100 620,150 630,125 670,125" fill="none" stroke="#5fe1a0" stroke-width="3"/>
          <rect x="600" y="230" width="300" height="30" rx="8" fill="#fff" stroke="#c7d2dc" stroke-width="3"/><rect x="600" y="258" width="300" height="40" fill="#d6e2ec"/><rect x="610" y="214" width="70" height="22" rx="10" fill="#fff"/>
          ${pnjG("prof", 260, 320, 1.15, "parle", L("prof"), Object.assign({}, O("prof"), { sarrau: true }))}
          ${joueurG(420, 320, 1.2)}`, joueur: { pose: "debout", o: { chandail: "#14b8c4" } } };
      case "biblio": {
        const livres = (y) => Array.from({ length: 26 }, (_, i) => `<rect x="${40 + i * 35}" y="${y - (20 + (i * 7) % 14)}" width="${22 + (i % 3) * 4}" height="${20 + (i * 7) % 14}" fill="${["#c0563f", "#2f6f9f", "#e0a43a", "#5a8f4e", "#7a4a8f", "#d97757"][i % 6]}"/>`).join("");
        return { svg: `${defsInt}${mur("#efe4cf")}${sol("#a6794f", true)}
          <rect x="20" y="20" width="960" height="250" fill="#7a5233"/>${[90, 160, 230].map((y) => `${livres(y)}<rect x="20" y="${y}" width="960" height="8" fill="#5e3e26"/>`).join("")}
          ${chaise(330, 360)}${joueurG(330, 360, 1.18)}
          ${chaise(700, 360)}${pnjG("c1", 700, 360, 1.15, "lit", { peau: 2, coiffure: "afro", teinte: 0, chandail: 6 }, { sac: false }, true)}
          <rect x="250" y="292" width="560" height="12" rx="3" fill="#8a5c38"/><rect x="270" y="304" width="10" height="70" fill="#6d4628"/><rect x="780" y="304" width="10" height="70" fill="#6d4628"/>
          <g transform="translate(520,292)"><rect x="-4" y="-50" width="8" height="50" fill="#2f5a46"/><path d="M-26,-50 L26,-50 L16,-70 L-16,-70 Z" fill="#2f8f5b"/><ellipse class="lum" cx="0" cy="-30" rx="40" ry="26" fill="#ffe9a8"/></g>
          <rect x="390" y="282" width="46" height="10" fill="#fff"/><rect x="620" y="280" width="40" height="12" fill="#c0563f"/>`, joueur: { pose: "ecrit" } };
      }
      case "chambre": {
        const act = o.act;
        const lit = `<rect x="560" y="236" width="380" height="20" rx="6" fill="#8a5c38"/><rect x="560" y="200" width="20" height="100" fill="#6d4628"/><rect x="920" y="216" width="20" height="84" fill="#6d4628"/>
          <rect x="580" y="214" width="340" height="26" rx="10" fill="#f3f4f8"/><rect x="590" y="200" width="80" height="26" rx="12" fill="#fff"/>`;
        const couverture = `<rect x="640" y="208" width="290" height="36" rx="12" fill="${o.couleur || "#4f86ec"}"/>`;
        const bureau = `<rect x="80" y="232" width="260" height="12" rx="3" fill="#b07b4f"/><rect x="92" y="244" width="10" height="56" fill="#8a5c38"/><rect x="318" y="244" width="10" height="56" fill="#8a5c38"/>
          <rect x="170" y="186" width="90" height="56" rx="4" fill="#2a3142"/><rect x="176" y="192" width="78" height="42" fill="#8fd0ff" class="ecran"/><rect x="150" y="240" width="130" height="5" rx="2" fill="#2a3142"/>`;
        const deco = `<rect x="380" y="70" width="90" height="120" rx="4" fill="#ec5f8a"/>${texte(425, 140, "★", 50, "#fff")}<rect x="490" y="80" width="40" height="40" rx="20" fill="#f2c14e" opacity=".9"/>`;
        let joueur;
        if (act === "dodo") joueur = `<g id="int-joueur" transform="translate(760,224) rotate(-90) scale(1.1)"></g>${couverture}`;
        else if (act === "reveil") joueur = `${joueurG(620, 330, 1.18)}`;
        else if (act === "loisir") joueur = `<g id="int-joueur" transform="translate(720,240) scale(1.1)"></g>`;
        else joueur = `${chaise(220, 360)}${joueurG(220, 360, 1.18)}`;
        const reveil = act === "reveil" ? `<g transform="translate(520,236)" class="reveil"><circle r="16" fill="#e4572e"/><circle r="11" fill="#fff"/><path d="M0,0 v-7 M0,0 h5" stroke="#333" stroke-width="2"/><circle cx="-12" cy="-14" r="5" fill="#e4572e"/><circle cx="12" cy="-14" r="5" fill="#e4572e"/></g>` : "";
        return { svg: `${defsInt}${mur("#dfe6f4")}${sol("#b8916a", true)}${fenetreInt(40, 40, 170, 130)}${deco}${lit}${bureau}${reveil}${joueur}
          ${o.parent ? pnjG("parent", 470, 330, 1.15, "parle", L("parent"), O("parent")) : ""}${o.coloc ? pnjG("jade", 470, 330, 1.15, "parle", L("jade"), O("jade")) : ""}`,
          joueur: { pose: act === "dodo" ? "couche" : act === "reveil" ? "etire" : act === "loisir" ? "telephone" : "ecrit" } };
      }
      case "cafe":
        return { svg: `${defsInt}${mur("#a8603e")}${Array.from({ length: 60 }, (_, i) => `<rect x="${(i % 12) * 90 - 40 + (Math.floor(i / 12) % 2) * 45}" y="${Math.floor(i / 12) * 45 + 10}" width="84" height="40" fill="rgba(0,0,0,.07)"/>`).join("")}${sol("#6b4a33", true)}
          <rect x="40" y="40" width="220" height="110" rx="6" fill="#2a2a2a"/>${texte(150, 78, "MENU", 20, "#f5e6c8")}${texte(150, 106, "Latté 4,75 $", 15, "#f5e6c8")}${texte(150, 128, "Muffin 3,25 $", 15, "#f5e6c8")}
          <rect x="40" y="200" width="250" height="100" fill="#5b3a26"/><rect x="30" y="190" width="270" height="14" rx="3" fill="#3f2a1c"/><rect x="80" y="150" width="60" height="40" rx="5" fill="#bfc4cc"/>
          ${pnjG("ami1", 520, 352, 1.15, "rit", L("maya"), O("maya"))}
          ${pnjG("ami2", 820, 352, 1.15, "boit", L("felix"), O("felix"), true)}
          ${joueurG(670, 360, 1.18)}
          <rect x="560" y="292" width="230" height="12" rx="6" fill="#3f2a1c"/><rect x="668" y="304" width="12" height="60" fill="#3f2a1c"/>
          ${[600, 680, 750].map((x) => `<g transform="translate(${x},292)"><rect x="-9" y="-16" width="18" height="16" rx="3" fill="#fff"/><path class="vapeur" d="M-3,-20 q4,-7 0,-14 M4,-20 q4,-7 0,-14" stroke="#fff" stroke-width="2" fill="none" opacity=".75"/></g>`).join("")}`, joueur: { pose: "rit" } };
      case "gym":
        return { svg: `${defsInt}${mur("#d9dde6")}${sol("#d8a865", true)}
          <rect x="-500" y="200" width="2000" height="8" fill="#e4572e"/>
          <g transform="translate(860,40)"><rect x="-6" y="0" width="12" height="260" fill="#555"/><rect x="-80" y="10" width="90" height="60" fill="#fff" stroke="#e4572e" stroke-width="4"/><rect x="-60" y="62" width="44" height="6" fill="#e4572e"/><path d="M-58,68 l6,26 h32 l6,-26" stroke="#ddd" stroke-width="2" fill="none"/></g>
          ${pnjG("ami2", 260, 330, 1.1, "court", L("felix"), Object.assign({}, O("felix"), { sac: false }))}
          ${joueurG(560, 330, 1.2)}
          <g id="ballon"><circle r="13" fill="#e8742c"/><path d="M-13,0 h26 M0,-13 v26" stroke="#7a3510" stroke-width="2"/></g>`, joueur: { pose: "saute", o: { sac: false } } };
      case "travail":
        return { svg: `${defsInt}${mur("#eaf3ec")}${sol("#c2c8cf")}
          ${[60, 140, 220].map((y) => `<rect x="40" y="${y}" width="380" height="8" fill="#9aa5b1"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${48 + i * 31}" y="${y - 30}" width="24" height="30" rx="3" fill="${["#e4572e", "#f2a024", "#4f86ec", "#2fae78", "#8b5cf6", "#ec5f8a"][(i + y) % 6]}"/>`).join("")}`).join("")}
          ${pnjG("client", 300, 340, 1.15, "salue", { peau: 3, coiffure: "chignon", teinte: 2, chandail: 7 }, { sacCouleur: "#2fae78" })}
          ${joueurG(660, 340, 1.2, true)}
          <rect x="480" y="240" width="380" height="100" rx="6" fill="#2f8f5b"/><rect x="470" y="232" width="400" height="14" rx="4" fill="#256f47"/>
          <g transform="translate(560,232)"><rect x="-30" y="-40" width="60" height="40" rx="4" fill="#2a3142"/><rect x="-24" y="-34" width="48" height="20" fill="#5fe1a0"/></g>
          <rect class="produit" x="700" y="216" width="24" height="16" rx="3" fill="#f2a024"/>
          ${pnjG("patron", 930, 330, 1.15, "debout", L("patron"), O("patron"), true)}`, joueur: { pose: "scanne", o: { tablier: "#2f8f5b", sac: false } } };
      default:
        return { svg: `${defsInt}${mur("#dfe6f4")}${sol("#b8916a")}${joueurG(500, 340, 1.2)}`, joueur: { pose: "debout" } };
    }
  }

  window.VIEART = { PEAUX, COIFFURES, TEINTES, CHANDAILS, LOOK_DEFAUT, perso, lier, poser, rue, vehicule, interieur, MONDE, LIEUX_X };
})();
