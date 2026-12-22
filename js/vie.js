/* Vie étudiante : horaire type d'une semaine, et outils communs à la simulation-jeu (voir session.js).
   La page a trois onglets : horaire type, simulation-jeu et méthodes d'étude (voir methodes.js). */
(function () {
  const { esc, store, page, fmt, num } = UI;
  const V = CE.VIE;
  const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const H0 = 7, H1 = 23;                      // heures affichées dans la grille
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const alea = (a, b) => a + Math.random() * (b - a);

  const DEFAUT = { niveau: "cegep", profil: "cegep-sciences", logement: "famille", ville: "Montréal", etude: null,
    travail: 10, trajet: 40, sommeil: 8, sorties: 6, sport: 2, economies: 1500, parents: 0 };

  /* ---------- Calculs communs ---------- */
  function profil(p) { return V.profils[p.profil]; }
  function heuresCours(pr) { return pr.cours.reduce((s, c) => s + c.t + c.l, 0); }
  function heuresPerso(pr) { return pr.cours.reduce((s, c) => s + c.p, 0); }
  function routine(p) { return p.logement === "famille" ? V.routine.famille : V.routine.autonome; }
  function trajetH(p) { return Math.round((p.trajet * 2 * 5) / 60 * 10) / 10; }
  function etude(p) { return p.etude == null ? heuresPerso(profil(p)) : p.etude; }

  function bilan(p) {
    const pr = profil(p);
    const parts = [
      { k: "cours", t: "Cours et labos", h: heuresCours(pr) },
      { k: "etude", t: "Étude et travaux", h: etude(p) },
      { k: "travail", t: "Emploi", h: p.travail },
      { k: "trajet", t: "Transport", h: trajetH(p) },
      { k: "sommeil", t: "Sommeil", h: p.sommeil * 7 },
      { k: "routine", t: "Repas, tâches, hygiène", h: routine(p) },
      { k: "sport", t: "Sport", h: p.sport },
      { k: "sorties", t: "Amis et sorties", h: p.sorties },
    ];
    const total = parts.reduce((s, x) => s + x.h, 0);
    return { parts, libre: Math.round((168 - total) * 10) / 10, charge: heuresCours(pr) + etude(p) + p.travail };
  }

  /* Dépenses d'une semaine selon le logement et la ville (données du module Budget). */
  function depensesSemaine(p, sorties) {
    const L = CE.LOYERS[p.ville] || CE.LOYERS._region;
    const D = V.depenses;
    const loyer = p.logement === "famille" ? 0 : (L[p.logement] || L.coloc) * 12 / 52;
    const epicerie = p.logement === "famille" ? D.epicerieFamille : D.epicerieAutonome;
    return loyer + epicerie + (L.transport || 0) * 12 / 52 + D.telephone + sorties * D.sortieParHeure;
  }

  /* ---------- Horaire type ---------- */
  function construireHoraire(p) {
    const pr = profil(p);
    const libre = Array.from({ length: 7 }, () => Array(24).fill(true));
    const blocs = [];
    const poser = (j, h, n, type, titre) => {
      for (let k = h; k < h + n; k++) libre[j][k] = false;
      blocs.push({ j, h, n, type, titre });
    };
    const peut = (j, h, n, diner = true) => {
      if (h < H0 || h + n > H1) return false;
      for (let k = h; k < h + n; k++) if (!libre[j][k] || (diner && k === 12 && n < 6)) return false;
      return true;
    };
    // 1) Cours et laboratoires, répartis du lundi au vendredi (stages d'abord : une journée complète).
    const segments = [];
    pr.cours.forEach((c) => {
      if (c.stage) { segments.push({ n: c.l, type: "stage", titre: c.labo || c.n, c }); return; }
      const parts = p.niveau === "uni" || c.t < 3 ? [c.t] : [2, c.t - 2];
      parts.filter(Boolean).forEach((n) => segments.push({ n, type: "cours", titre: c.n, c }));
      if (c.l) segments.push({ n: c.l, type: "labo", titre: c.labo || `${c.n} (pratique)`, c });
    });
    segments.sort((a, b) => b.n - a.n);
    let jour = 0;
    const jourDe = new Map();
    segments.forEach((s) => {
      for (let essai = 0; essai < 5; essai++) {
        const j = (jour + essai) % 5;
        if ((jourDe.get(s.c) || []).includes(j)) continue;
        const debut = s.type === "stage" ? [8] : [8, 9, 10, 13, 14, 15, 11, 16];
        const h = debut.find((x) => peut(j, x, s.n, s.type !== "stage"));
        if (h != null) {
          poser(j, h, s.n, s.type, s.titre);
          jourDe.set(s.c, [...(jourDe.get(s.c) || []), j]);
          jour = (j + 1) % 5;
          return;
        }
      }
    });
    // 2) Emploi : la fin de semaine d'abord, puis le jeudi et le vendredi soir.
    let w = p.travail;
    [[5, 9, 8], [6, 10, 6], [4, 17, 4], [3, 17, 4], [6, 16, 4]].forEach(([j, h, max]) => {
      if (w <= 0) return;
      const n = Math.min(w, max);
      if (peut(j, h, n, false)) { poser(j, h, n, "travail", "Emploi"); w -= n; }
    });
    // 3) Sport et sorties.
    let sp = p.sport;
    [[1, 17], [3, 17], [5, 18], [0, 17], [2, 17], [6, 9]].forEach(([j, h]) => {
      if (sp <= 0) return;
      const n = Math.min(sp, 2);
      if (peut(j, h, n, false)) { poser(j, h, n, "sport", "Sport"); sp -= n; }
    });
    let so = p.sorties;
    [[4, 19], [5, 19], [2, 19], [6, 13]].forEach(([j, h]) => {
      if (so <= 0) return;
      const n = Math.min(so, 4);
      const h2 = [h, h + 1, h + 2].find((x) => peut(j, x, n, false));
      if (h2 != null) { poser(j, h2, n, "sorties", "Amis et sorties"); so -= n; }
    });
    // 4) Étude : les trous de la journée, puis les soirs de semaine, puis la fin de semaine.
    let e = etude(p);
    const creneaux = [];
    for (let j = 0; j < 5; j++) for (let h = 8; h < 17; h++) if (h !== 12) creneaux.push([j, h]);
    for (let j = 0; j < 4; j++) for (let h = 19; h < 22; h++) creneaux.push([j, h]);
    for (const j of [6, 5]) for (let h = 13; h < 18; h++) creneaux.push([j, h]);
    creneaux.forEach(([j, h]) => {
      if (e <= 0 || !peut(j, h, 1, false)) return;
      const n = Math.min(e, peut(j, h, 2, false) && h + 2 <= 22 && !(h < 12 && h + 2 > 12) ? 2 : 1);
      poser(j, h, n, "etude", "Étude et travaux"); e -= n;
    });
    // Fusion visuelle des blocs d'étude ou d'emploi qui se suivent.
    blocs.sort((a, b) => a.j - b.j || a.h - b.h);
    const fusion = [];
    blocs.forEach((b) => {
      const d = fusion[fusion.length - 1];
      if (d && d.j === b.j && d.type === b.type && d.titre === b.titre && d.h + d.n === b.h && (b.type === "etude" || b.type === "travail")) d.n += b.n;
      else fusion.push(Object.assign({}, b));
    });
    return { blocs: fusion, etudeManquante: Math.max(0, e), travailManquant: Math.max(0, w) };
  }

  const TYPES = {
    cours: "Cours", labo: "Labo ou atelier", stage: "Stage", etude: "Étude", travail: "Emploi", sport: "Sport", sorties: "Amis et sorties",
  };

  function horaireHtml(p) {
    const pr = profil(p);
    const { blocs, etudeManquante, travailManquant } = construireHoraire(p);
    const lignes = H1 - H0;
    return `
      <div class="horaire-wrap"><div class="horaire" style="grid-template-rows: auto repeat(${lignes}, var(--h-ligne))">
        <span class="h-coin"></span>${JOURS.map((j, i) => `<span class="h-jour" style="grid-column:${i + 2}">${j}</span>`).join("")}
        ${Array.from({ length: lignes }, (_, i) => `<span class="h-heure" style="grid-row:${i + 2}">${H0 + i} h</span>`).join("")}
        ${Array.from({ length: 7 * lignes }, (_, i) => `<span class="h-case" style="grid-column:${(i % 7) + 2};grid-row:${Math.floor(i / 7) + 2}"></span>`).join("")}
        ${blocs.map((b) => `<div class="h-bloc t-${b.type}" style="grid-column:${b.j + 2};grid-row:${b.h - H0 + 2} / span ${b.n}" title="${esc(b.titre)} · ${b.h} h à ${b.h + b.n} h">
          <b>${esc(b.titre)}</b><span>${b.h} h – ${b.h + b.n} h</span></div>`).join("")}
      </div></div>
      <div class="legende">${Object.entries(TYPES).map(([k, t]) => `<span><i class="t-${k}"></i>${t}</span>`).join("")}</div>
      ${etudeManquante || travailManquant ? `<p class="badge warn">${etudeManquante ? `${etudeManquante} h d'étude` : ""}${etudeManquante && travailManquant ? " et " : ""}${travailManquant ? `${travailManquant} h d'emploi` : ""} n'entrent pas dans la semaine : ton horaire est trop chargé.</p>` : ""}
      <p class="muted small">Exemple d'horaire de 1re session. Ton vrai horaire dépend de ton établissement et de tes groupes ; il est souvent connu une ou deux semaines avant la rentrée. Le transport (${fmt(trajetH(p), 1)} h par semaine) n'est pas dessiné.</p>
      <details class="panel"><summary><b>Les cours de cette session</b> <span class="muted small">${p.niveau === "cegep" ? "pondération théorie-pratique-travail personnel" : "heures par semaine : cours, labo ou TP, travail personnel"}</span></summary>
        <table class="tbl"><thead><tr><th>Cours</th><th>En classe</th><th>Labo, atelier ou stage</th><th>Travail perso</th></tr></thead><tbody>
        ${pr.cours.map((c) => `<tr><td>${esc(c.n)}${c.fg ? ' <span class="tag">formation générale</span>' : ""}</td><td>${c.t} h</td><td>${c.l} h</td><td>${c.p} h</td></tr>`).join("")}
        <tr><td><b>Total</b></td><td colspan="2"><b>${heuresCours(pr)} h</b> par semaine à l'horaire</td><td><b>${heuresPerso(pr)} h</b></td></tr></tbody></table>
        <p class="small muted">${p.niveau === "cegep" ? "Au cégep, chaque cours a une pondération (ex. 3-2-3) : heures de théorie, de pratique et de travail personnel par semaine." : "À l'université, 1 crédit représente 45 heures de travail pendant la session : 15 crédits, c'est environ 45 heures par semaine, cours compris."}</p>
      </details>`;
  }

  /* ---------- Mise en scène (dessin animé : voir vie-art.js et vie-scene.js) ---------- */
  const animOn = () => store.get("vie:anim", true);
  const lireLook = () => Object.assign({}, VIEART.LOOK_DEFAUT, store.get("vie:look", {}));

  /* Calendrier : le cégep commence vers la fin d'août, l'université après la fête du Travail. */
  function dateDe(p, w, j) {
    const d = new Date(new Date().getFullYear(), 8, 1);
    while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
    if (p.niveau === "cegep") d.setDate(d.getDate() - 14);
    d.setDate(d.getDate() + (w - 1) * 7 + j);
    return d;
  }
  function saison(d) {
    const m = d.getMonth();
    if (m === 11 || (m === 10 && d.getDate() >= 18)) return "hiver";
    return m === 10 ? "novembre" : m === 9 ? "automne" : "ete";
  }
  function meteo(w, sa) {
    const r = (Math.sin(w * 99.7) + 1) / 2;
    if (sa === "hiver") return r < 0.6 ? "neige" : "clair";
    if (r < 0.28) return "pluie";
    return sa === "automne" && r < 0.75 ? "feuilles" : "clair";
  }

  /* Horaire réel d'une semaine (la relâche n'a pas de cours). */
  function blocsDe(p, w) {
    const relache = w === V.relache;
    return construireHoraire(p).blocs.filter((b) => !(relache && ["cours", "labo", "stage"].includes(b.type)));
  }

  /* Personnages résolus selon le niveau (prof de cégep ou d'université) et le teint du joueur (parent). */
  function pnjDe(p, look) {
    const P = CE.HISTOIRES.pnj, r = {};
    Object.entries(P).forEach(([k, v]) => (r[k] = Object.assign({}, v)));
    if (p.niveau === "uni") Object.assign(r.prof, { nom: P.prof.nomUni, look: P.prof.lookUni, o: P.prof.oUni });
    r.parent.look = Object.assign({}, P.parent.look, { peau: look.peau });
    return r;
  }

  function confettis(vue) {
    if (!animOn()) return;
    const box = document.createElement("div"); box.className = "confettis"; box.setAttribute("aria-hidden", "true");
    const couleurs = ["#ff5d8f", "#ffd166", "#06d6a0", "#4cc9f0", "#8b5cf6", "#ff8c42"];
    box.innerHTML = Array.from({ length: 90 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${couleurs[i % couleurs.length]};animation-delay:${(Math.random() * 0.8).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`).join("");
    vue.appendChild(box);
    setTimeout(() => box.remove(), 4500);
  }

  /* Choix de l'apparence du personnage, avec aperçu. */
  function lookHtml(look) {
    const A = VIEART;
    const pastilles = (cle, liste) => liste.map((c, i) => `<button type="button" class="pastille ${look[cle] === i ? "on" : ""}" data-look="${cle}:${i}" style="background:${c}" aria-label="${cle} ${i + 1}"></button>`).join("");
    return `<div class="look">
      <svg class="look-apercu" viewBox="-60 -165 120 170" aria-hidden="true"><ellipse cx="0" cy="0" rx="34" ry="6" fill="rgba(0,0,0,.12)"/><g id="look-perso" transform="scale(1.05)">${A.perso(look)}</g></svg>
      <div class="look-choix">
        <div><span class="small muted">Peau</span><div class="look-rang">${pastilles("peau", A.PEAUX)}</div></div>
        <div><span class="small muted">Coiffure</span><div class="look-rang">${Object.entries(A.COIFFURES).map(([k, n]) => `<button type="button" class="chip-btn ${look.coiffure === k ? "on" : ""}" data-look="coiffure:${k}">${n}</button>`).join("")}</div></div>
        <div><span class="small muted">Cheveux</span><div class="look-rang">${pastilles("teinte", A.TEINTES)}</div></div>
        <div><span class="small muted">Chandail</span><div class="look-rang">${pastilles("chandail", A.CHANDAILS)}</div></div>
      </div></div>`;
  }

  /* ---------- Page ---------- */
  const TITRES = {
    horaire: ["Une semaine d'études, heure par heure", "Règle ta situation : l'horaire type se dessine tout seul, avec tes heures de cours, d'étude, d'emploi et de sommeil."],
    simulation: ["Simulation-jeu d'une session", ""],
    methodes: ["Méthodes d'étude", "Dix façons d'apprendre mieux, sans étudier plus longtemps : comment faire, quand les utiliser, et des outils pour commencer tout de suite."],
  };

  function vie(app, params) {
    const p = Object.assign({}, DEFAUT, store.get("vie:params", {}));
    const changerNiveau = (n) => { p.niveau = n; p.profil = n === "uni" ? "uni-genie" : "cegep-sciences"; p.etude = null; };
    const nv = params.get("niveau");
    if ((nv === "cegep" || nv === "uni") && p.niveau !== nv) changerNiveau(nv);
    let onglet = TITRES[params.get("vue")] ? params.get("vue") : store.get("vie:onglet", "horaire");
    if (!TITRES[onglet]) onglet = "horaire";
    let quitter = null;
    const villes = Object.keys(CE.LOYERS).filter((v) => v !== "_region");
    const sauver = () => { store.set("vie:params", p); store.set("vie:onglet", onglet); };

    const slider = (k, t, min, max, pas, unite) => `<label>${t} <output id="o-${k}">${fmt(k === "etude" ? etude(p) : p[k], pas < 1 ? 1 : 0)} ${unite}</output>
      <input type="range" data-k="${k}" min="${min}" max="${max}" step="${pas}" value="${k === "etude" ? etude(p) : p[k]}"></label>`;

    function reglagesHtml() {
      const profils = Object.entries(V.profils).filter(([, x]) => x.niveau === p.niveau);
      return `<div class="panel">
          <div class="filters">
            <label>Programme <select id="profil">${profils.map(([k, x]) => `<option value="${k}" ${k === p.profil ? "selected" : ""}>${esc(x.nom)}</option>`).join("")}</select></label>
            <label>Logement <select id="logement">${Object.entries(CE.LOGEMENT_TYPES).map(([k, v]) => `<option value="${k}" ${k === p.logement ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></label>
            <label>Ville <select id="ville">${villes.map((v) => `<option ${v === p.ville ? "selected" : ""}>${esc(v)}</option>`).join("")}<option value="_region" ${p.ville === "_region" ? "selected" : ""}>Autre ville en région</option></select></label>
            <label>Économies au départ <input id="economies" inputmode="numeric" value="${esc(p.economies)}" class="w-sm"></label>
            <label>Aide par mois (parents, AFE) <input id="parents" inputmode="numeric" value="${esc(p.parents)}" class="w-sm"></label>
          </div>
          <div class="sliders">
            ${slider("etude", "Étude et travaux", 0, 50, 1, "h/sem.")}
            ${slider("travail", "Emploi", 0, 35, 1, "h/sem.")}
            ${slider("sommeil", "Sommeil", 5, 10, 0.5, "h/nuit")}
            ${slider("sorties", "Amis et sorties", 0, 20, 1, "h/sem.")}
            ${slider("sport", "Sport", 0, 12, 1, "h/sem.")}
            ${slider("trajet", "Trajet (aller)", 0, 120, 5, "min")}
          </div>
          <div id="bilan"></div>
        </div>`;
    }

    /* Change d'onglet en gardant l'adresse à jour, pour que les liens et le bouton Précédent restent justes. */
    function aller(k) { onglet = k; history.replaceState(null, "", `#/vie?vue=${k}`); rendre(); }

    function rendre() {
      if (quitter) { quitter(); quitter = null; }
      const [titre, intro] = TITRES[onglet];
      const o = (k, ico, t) => `<button data-o="${k}" class="${onglet === k ? "on" : ""}" aria-pressed="${onglet === k}">${ICO(ico)} ${t}</button>`;
      app.innerHTML = page({
        titre, intro,
        retour: { href: p.niveau === "uni" ? "#/cegep" : "#/secondaire", label: p.niveau === "uni" ? "Cégep" : "Secondaire" },
        contenu: `
        <div class="vie-barre">
          <div class="seg" id="onglets">${o("horaire", "calendrier", "Horaire type")}${o("simulation", "manette", "Simulation-jeu")}${o("methodes", "ampoule", "Méthodes d'étude")}</div>
          ${onglet === "methodes" ? "" : `<div class="seg" id="niv"><button data-n="cegep" class="${p.niveau === "cegep" ? "on" : ""}">Au cégep</button><button data-n="uni" class="${p.niveau === "uni" ? "on" : ""}">À l'université</button></div>`}
        </div>
        ${onglet === "horaire" ? reglagesHtml() : ""}
        <div id="vue"></div>`,
      });
      app.querySelector(".page").classList.add("vie-page", "vie-" + onglet);
      brancher();
      const vue = app.querySelector("#vue");
      vue.classList.toggle("jeu-anim", animOn());
      if (onglet === "simulation") quitter = SESSION.monter(vue, { p, page: app.querySelector(".page"), aller });
      else if (onglet === "methodes") quitter = METHODES.monter(vue, params.get("m"));
      else maj();
      sauver();
    }

    function maj() {
      const b = bilan(p);
      app.querySelector("#bilan").innerHTML = `
        <div class="semaine168" role="img" aria-label="Répartition des 168 heures de la semaine">
          ${b.parts.map((x) => `<i class="t-${x.k}" style="flex:${Math.max(x.h, 0)}" title="${x.t} : ${fmt(x.h, 1)} h"></i>`).join("")}${b.libre > 0 ? `<i class="t-libre" style="flex:${b.libre}" title="Temps libre : ${fmt(b.libre, 1)} h"></i>` : ""}
        </div>
        <div class="legende">${b.parts.map((x) => `<span><i class="t-${x.k}"></i>${x.t} ${fmt(x.h, 1)} h</span>`).join("")}<span><i class="t-libre"></i>Temps libre ${fmt(b.libre, 1)} h</span></div>
        <p class="small"><b>Charge de travail : ${fmt(b.charge, 0)} h par semaine</b> (cours, étude et emploi)${b.charge > 55 ? ' <span class="badge ko">très lourde</span>' : b.charge > 45 ? ' <span class="badge mid">lourde, comme un emploi à temps plein et plus</span>' : ' <span class="badge ok">raisonnable</span>'}
        · Revenus d'emploi ≈ ${fmt(p.travail * CE.SALAIRE_MIN * 0.87, 0)} $ net par semaine · Dépenses ≈ ${fmt(depensesSemaine(p, p.sorties), 0)} $ par semaine</p>`;
      app.querySelector("#vue").innerHTML = horaireHtml(p);
      sauver();
    }

    function brancher() {
      const $ = (s) => app.querySelector(s);
      if ($("#niv")) $("#niv").onclick = (e) => { const n = e.target.dataset.n; if (n && n !== p.niveau) { changerNiveau(n); rendre(); } };
      $("#onglets").onclick = (e) => { const o = e.target.closest("[data-o]"); if (o) aller(o.dataset.o); };
      if (onglet !== "horaire") return;
      $("#profil").onchange = (e) => { p.profil = e.target.value; p.etude = null; rendre(); };
      ["logement", "ville"].forEach((k) => ($("#" + k).onchange = (e) => { p[k] = e.target.value; maj(); }));
      ["economies", "parents"].forEach((k) => ($("#" + k).oninput = (e) => { p[k] = num(e.target.value) ?? 0; maj(); }));
      app.querySelectorAll('input[type="range"]').forEach((r) => (r.oninput = () => {
        p[r.dataset.k] = Number(r.value);
        const o = $("#o-" + r.dataset.k);
        o.textContent = `${fmt(Number(r.value), Number(r.step) < 1 ? 1 : 0)} ${o.textContent.split(" ").slice(1).join(" ")}`;
        maj();
      }));
    }

    rendre();
    if (params.get("vue")) window.scrollTo(0, 0);
  }

  window.VIE = { vie, _construireHoraire: construireHoraire, _bilan: bilan,
    outils: { DEFAUT, clamp, alea, profil, heuresCours, heuresPerso, routine, trajetH, etude, depensesSemaine, bilan, blocsDe, dateDe, saison, meteo, pnjDe, animOn, lireLook, lookHtml, confettis } };
})();
