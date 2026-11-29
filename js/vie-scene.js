/* Moteur de la scène animée : la semaine est découpée en plans (réveil, trajets dans la rue,
   cours, activités, dodo), avec caméra qui suit le personnage, ciel qui suit l'heure,
   dialogues avec les personnages et mini-jeux. */
(function () {
  const A = () => window.VIEART;
  const esc = (s) => UI.esc(s);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const hasard = (t) => t[Math.floor(Math.random() * t.length)];
  const JOURS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const JOURS_COURTS = ["Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam.", "Dim."];
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const ACT = { cours: "📖", labo: "🧪", stage: "🩺", etude: "✏️", travail: "💼", sport: "⚽", sorties: "🎉", reveil: "⏰", dodo: "💤", loisir: "📱", marche: "🚶", examen: "📝" };
  const FX = { cours: ["💡", "❓", "📐", "✍️"], labo: ["🧪", "⚗️", "✨"], stage: ["🩺", "📋", "💉"], etude: ["✏️", "✨", "📚", "🧠"], travail: ["🪙", "💵", "🪙"], sport: ["💦", "💪", "🏀"], sorties: ["😂", "🎵", "☕", "💬"], dodo: ["💤", "z", "Z"], reveil: ["⏰", "🥱"], loisir: ["📱", "🎮", "📺"] };
  const FORMULES = { "cegep-sciences": ["F = m·a", "PV = nRT", "∫ x² dx = x³/3"], "cegep-humaines": ["Offre ↔ demande", "Freud · Piaget", "Révolution tranquille"], "cegep-arts": ["Composition · Lumière", "Rimbaud, 1871", "Plan · cadrage"],
    "cegep-infirmier": ["Signes vitaux", "PA 120/80", "Soins de plaie"], "cegep-informatique": ["for (i = 0; i < n; i++)", "SELECT * FROM", "if (x) { … }"], "uni-genie": ["Σ F = 0", "V = R·I", "dU = δQ − δW"],
    "uni-sciences": ["ADN → ARN → protéine", "Mitose · méiose", "pH = −log[H⁺]"], "uni-sociales": ["Méthode scientifique", "n = 120, p < 0,05", "Théorie de l'attachement"], "uni-sante": ["Évaluation clinique", "Pharmacologie", "Plan de soins"],
    "uni-admin": ["Actif = Passif + Capitaux", "VAN · TRI", "4 P du marketing"], "uni-info": ["O(n log n)", "class Noeud { }", "Graphes et arbres"] };

  /* Ce qui est écrit au tableau : selon le cours, sinon selon le programme. */
  const PAR_COURS = [[/littérature|français|langue/i, ["Thèse · arguments · exemples", "Figures de style", "Analyse littéraire"]], [/philo/i, ["« Connais-toi toi-même »", "Prémisse → conclusion", "Platon · Aristote"]],
    [/anglais|english/i, ["Present perfect", "Essay outline", "Vocabulary quiz Friday"]], [/calcul|math|algèbre|statist/i, ["f'(x) = lim (f(x+h) − f(x)) / h", "∫ x² dx = x³/3", "y = mx + b"]],
    [/chimie/i, ["PV = nRT", "H₂O · NaCl", "n = m / M"]], [/physique|mécanique/i, ["F = m·a", "E = ½ m v²", "v = d / t"]], [/biolog|anatomie/i, ["ADN → ARN → protéine", "La cellule", "Mitose · méiose"]],
    [/psycho/i, ["Freud · Piaget", "Stimulus → réponse"]], [/histoire/i, ["1960 : Révolution tranquille", "Ligne du temps"]], [/économ/i, ["Offre ↔ demande", "PIB = C + I + G + X − M"]],
    [/programm|informati|algorithm/i, ["for (i = 0; i < n; i++)", "if (x) { … }"]], [/soins|infirm|santé/i, ["Signes vitaux", "PA 120/80"]], [/compta|finance|gestion|admin/i, ["Actif = Passif + Capitaux", "VAN · TRI"]]];
  function formuleDe(titre, profil) {
    const m = PAR_COURS.find(([re]) => re.test(titre || ""));
    return hasard(m ? m[1] : FORMULES[profil] || ["f(x) = 2x + 3"]);
  }

  /* ---------- Ciel ---------- */
  const CIEL = [[0, "#0b1030", "#1b2350"], [5.5, "#141a40", "#2b3266"], [7, "#f59a6c", "#fcd9a8"], [9, "#5fb4ea", "#c4e8fb"], [16, "#4fa8e6", "#b8e2fa"],
    [18, "#f39a5b", "#fbd08a"], [19.5, "#a94b78", "#f08a6b"], [21, "#262b63", "#4a3f78"], [23, "#0b1030", "#1b2350"], [24, "#0b1030", "#1b2350"]];
  function melange(a, b, k) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    return `rgb(${[16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k)).join(",")})`;
  }
  function ciel(h) {
    h = ((h % 24) + 24) % 24;
    let i = 0;
    while (i < CIEL.length - 2 && CIEL[i + 1][0] <= h) i++;
    const [h1, a1, b1] = CIEL[i], [h2, a2, b2] = CIEL[i + 1], k = (h - h1) / (h2 - h1 || 1);
    return [melange(a1, a2, k), melange(b1, b2, k)];
  }
  function nuit(h) {
    h = ((h % 24) + 24) % 24;
    if (h >= 21 || h < 5.5) return 1;
    if (h >= 18) return (h - 18) / 3;
    return h < 8 ? 1 - (h - 5.5) / 2.5 : 0;
  }

  /* ---------- Plans de la semaine ---------- */
  const lieuDe = (b) => (["cours", "labo", "stage"].includes(b.type) ? "campus" : b.type === "etude" ? (b.j < 5 && b.h < 17 ? "campus" : "maison") : b.type);
  function interieurDe(b) {
    const titre = b.titre || "";
    if ((b.type === "cours" || b.type === "labo") && /activité physique|éducation physique/i.test(titre)) return "gym";
    if (b.type === "cours") return "classe";
    if (b.type === "labo") return /programm|informati|code|logiciel|web|base de données/i.test(titre) ? "info" : /labo|chimie|physique|biolog|science|anatomie|soins/i.test(titre) ? "labo" : "classe";
    if (b.type === "stage") return "stage";
    if (b.type === "etude") return lieuDe(b) === "campus" ? "biblio" : "chambre";
    return { travail: "travail", sport: "gym", sorties: "cafe" }[b.type] || "chambre";
  }

  function plans(blocs, o, depuis = 0) {
    const L = A().LIEUX_X, P = [];
    const marche = (de, a, j, h0, h1) => { if (de !== a) P.push({ k: "ext", de, a, j, h0, h1, d: Math.max(0.5, Math.abs(L[a] - L[de]) / 560) }); };
    for (let j = depuis; j < 7; j++) {
      const jour = blocs.filter((b) => b.j === j).sort((a, b) => a.h - b.h);
      P.push({ k: "int", lieu: "chambre", act: "reveil", j, h0: 7, h1: 7.5, d: 0.6 });
      if (o.dialogue && o.dialogue.jour === j) P.push({ k: "dialogue", j, h0: 7.5, h1: 7.5 });
      let ici = "maison", h = 7.5, dinerFait = false;
      jour.forEach((b) => {
        const lieu = lieuDe(b);
        marche(ici, lieu, j, h, b.h);
        const dernier = P[P.length - 1];
        // Deux blocs de suite au même endroit et de même nature : un seul plan.
        if (dernier && dernier.k === "int" && dernier.j === j && dernier.act === b.type && dernier.lieu === interieurDe(b) && Math.abs(dernier.h1 - b.h) < 0.01) {
          dernier.h1 = b.h + b.n; dernier.d = clamp(0.5 + 0.14 * (dernier.h1 - dernier.h0), 0.7, 1.9);
        } else P.push({ k: "int", lieu: interieurDe(b), act: b.type, titre: b.titre, j, h0: b.h, h1: b.h + b.n, d: clamp(0.5 + 0.14 * b.n, 0.7, 1.9) });
        ici = lieu; h = b.h + b.n;
        if (o.diner && j === 1 && !dinerFait && lieu === "campus" && h >= 11 && h <= 14) { P.push({ k: "jeu", jeu: "diner", j, h0: 12, h1: 12 }); dinerFait = true; }
        if (o.examen && j === 3 && lieu === "campus" && !P.some((x) => x.k === "examen")) {
          if (o.revision) P.push({ k: "jeu", jeu: "revision", j, h0: h, h1: h });
          P.push({ k: "examen", j, h0: h, h1: h + 1, d: 1.1 });
        }
      });
      if (o.examen && j === 3 && !P.some((x) => x.k === "examen")) {
        marche(ici, "campus", j, h, h + 0.5); ici = "campus";
        if (o.revision) P.push({ k: "jeu", jeu: "revision", j, h0: 9, h1: 9 });
        P.push({ k: "examen", j, h0: 9, h1: 12, d: 1.1 });
      }
      if (!jour.length) P.push({ k: "int", lieu: "chambre", act: "loisir", j, h0: 10, h1: 20, d: 0.9 });
      marche(ici, "maison", j, h, Math.min(23, h + 0.5));
      // Soirée libre à la maison avant le dodo.
      const hm = Math.max(h + 0.5, jour.length ? 0 : 20);
      if (hm < 21.5) P.push({ k: "int", lieu: "chambre", act: "loisir", j, h0: hm, h1: 23, d: 0.8 });
      P.push({ k: "int", lieu: "chambre", act: "dodo", j, h0: 23, h1: 31, d: 0.7 });
    }
    return P;
  }

  /* ---------- Gabarit de la scène ---------- */
  function html(o) {
    const gouttes = o.meteo === "clair" ? "" : Array.from({ length: o.meteo === "pluie" ? 40 : 26 }, (_, i) =>
      `<i style="left:${(i * 37 + 11) % 100}%;animation-delay:-${((i * 0.37) % 3).toFixed(2)}s;animation-duration:${o.meteo === "pluie" ? (0.6 + (i % 5) * 0.08).toFixed(2) : (3 + (i % 5) * 0.6).toFixed(1)}s">${o.meteo === "neige" ? "❄" : o.meteo === "feuilles" ? (i % 2 ? "🍂" : "🍁") : ""}</i>`).join("");
    return `<div class="scene-wrap">
      <div class="scene2 vue-ext meteo-${o.meteo}" id="scene" style="--nuit:0">
        <svg class="sc-ext" id="sc-ext" viewBox="0 0 1000 380" preserveAspectRatio="xMinYMin slice" aria-hidden="true">${A().rue(o.niveau, o.saison)}</svg>
        <svg class="sc-int" id="sc-int" viewBox="0 0 1000 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true"></svg>
        <div class="meteo">${gouttes}</div>
        <div class="hud"><b id="sc-hud">${esc(o.hud || "")}</b><span id="sc-act" hidden></span><span class="hud-meteo">${{ neige: "🌨️", pluie: "🌧️", feuilles: "🍂", clair: "🌤️" }[o.meteo]}</span></div>
        <div class="sc-ctrl" id="sc-ctrl" hidden>
          <button type="button" data-sc="pause" title="Pause">⏸</button>
          ${[1, 2, 4].map((v) => `<button type="button" data-sc="v" data-v="${v}" title="Vitesse ${v}×">${v}×</button>`).join("")}
          <button type="button" data-sc="passer" title="Passer la semaine">⏭</button>
        </div>
        <div class="sc-couche" id="sc-vn"></div>
        <div class="sc-couche" id="sc-mj"></div>
        <div class="sc-overlay" id="sc-overlay"></div>
      </div>
      <div class="jours-strip" id="sc-strip">${JOURS.map((jn, j) => `<div class="js-jour" data-j="${j}"><b>${jn}</b><div class="js-barre">${(o.blocs || []).filter((b) => b.j === j).map((b) => `<i class="t-${b.type}" style="left:${((b.h - 7) / 16) * 100}%;width:${(b.n / 16) * 100}%"></i>`).join("")}</div></div>`).join("")}<span class="js-tete" id="sc-tete" hidden></span></div>
    </div>`;
  }

  /* ---------- Outils communs aux deux modes (repos et semaine) ---------- */
  function monter(vue, o) {
    const scene = vue.querySelector("#scene");
    if (!scene) return null;
    const ext = scene.querySelector("#sc-ext"), int = scene.querySelector("#sc-int");
    const $ = (s) => ext.querySelector(s);
    // Lumières de nuit (fenêtres et lampadaires) recopiées au-dessus du voile sombre.
    const lum = $("#lumieres");
    ext.querySelectorAll("#monde .lum, #monde .halo").forEach((el) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      const t = el.parentNode.getAttribute("transform"); if (t) g.setAttribute("transform", t);
      g.appendChild(el.cloneNode(true)); lum.appendChild(g);
      el.remove();
    });
    const joueurExt = $("#ext-joueur");
    joueurExt.innerHTML = A().perso(o.look);
    const r = {
      scene, ext, int, joueurExt, pj: A().lier(joueurExt), camX: 0, vw: 1000,
      ciel: [$("#ciel-h"), $("#ciel-b")], soleil: $("#soleil"), lune: $("#lune"), etoiles: $("#etoiles"), fixe: $("#fixe"), nuages: $("#nuages"), collines: $("#collines"), voile: $("#voile"), vehicules: $("#vehicules"),
      intCle: "", intPj: null, intPnj: [], intInfo: null,
    };
    return r;
  }
  function cadrer(r, x) {
    const W = r.scene.clientWidth || 800, Hpx = r.scene.clientHeight || 340;
    r.vw = 380 * W / Hpx;
    r.camX = clamp(x - r.vw / 2, -60, A().MONDE.largeur + 60 - r.vw);
    r.ext.setAttribute("viewBox", `${r.camX.toFixed(1)} 0 ${r.vw.toFixed(1)} 380`);
    r.fixe.setAttribute("transform", `translate(${r.camX.toFixed(1)},0)`);
    r.collines.setAttribute("transform", `translate(${(r.camX * 0.45).toFixed(1)},0)`);
  }
  function eclairer(r, h, tAnim) {
    const [c1, c2] = ciel(h), n = nuit(h);
    r.ciel[0].setAttribute("stop-color", c1); r.ciel[1].setAttribute("stop-color", c2);
    r.scene.style.setProperty("--nuit", n.toFixed(3));
    r.voile.setAttribute("opacity", (n * 0.42).toFixed(3));
    r.etoiles.setAttribute("opacity", n.toFixed(2));
    const hh = ((h % 24) + 24) % 24, ks = (hh - 6) / 14, km = (hh >= 18 ? hh - 18 : hh + 6) / 13;
    const arc = (k) => [r.vw * (0.06 + 0.88 * clamp(k, 0, 1)), 250 - Math.sin(Math.PI * clamp(k, 0, 1)) * 200];
    const [sx, sy] = arc(ks), [lx, ly] = arc(km);
    r.soleil.setAttribute("transform", `translate(${sx.toFixed(1)},${sy.toFixed(1)})`); r.soleil.setAttribute("opacity", ks > 0 && ks < 1 ? 1 : 0);
    r.lune.setAttribute("transform", `translate(${lx.toFixed(1)},${ly.toFixed(1)})`); r.lune.setAttribute("opacity", n.toFixed(2));
    r.nuages.setAttribute("transform", `translate(${(r.camX * 0.75 + ((tAnim * 8) % 1600) - 200).toFixed(1)},0)`);
    // Ciel vu par les fenêtres des intérieurs.
    const h1 = r.int.querySelector("#cint-h"), h2 = r.int.querySelector("#cint-b");
    if (h1) { h1.setAttribute("stop-color", c1); h2.setAttribute("stop-color", c2); }
  }

  /* Affiche un intérieur et y place le joueur et les personnages. */
  function entrer(r, type, o) {
    const cle = type + "|" + (o.act || "") + "|" + (o.titre || "");
    if (r.intCle === cle) return;
    r.intCle = cle;
    const info = A().interieur(type, o);
    r.int.innerHTML = info.svg;
    const g = r.int.querySelector("#int-joueur");
    if (g) g.innerHTML = A().perso(o.look, info.joueur.o || {});
    r.intPj = A().lier(g);
    r.intPnj = [...r.int.querySelectorAll(".pnj")].map((el) => ({ r: A().lier(el), pose: el.dataset.pose }));
    r.intInfo = info;
    r.int.classList.remove("fondu"); void r.int.getBoundingClientRect(); r.int.classList.add("fondu");
  }
  function vue(r, quoi) {
    r.scene.classList.toggle("vue-int", quoi === "int");
    r.scene.classList.toggle("vue-ext", quoi !== "int");
  }

  /* Particules au-dessus d'un point de l'image (coordonnées de l'intérieur 1000 × 380). */
  function particule(r, txt, x, y, cls = "") {
    const W = r.scene.clientWidth, Hp = r.scene.clientHeight, k = Math.max(W / 1000, Hp / 380);
    const px = (W - 1000 * k) / 2 + x * k, py = Hp - (380 - y) * k;
    const e = document.createElement("span");
    e.className = "fx " + cls; e.textContent = txt;
    e.style.left = px + "px"; e.style.top = py + "px";
    r.scene.appendChild(e);
    setTimeout(() => e.remove(), 1500);
  }

  /* ---------- Mode repos : la scène vit doucement entre deux semaines ---------- */
  function repos(vueEl, o) {
    const r = monter(vueEl, o);
    if (!r) return () => {};
    const L = A().LIEUX_X;
    const x = o.fini ? L.campus + 60 : L.maison + 70;
    r.joueurExt.setAttribute("transform", `translate(${x},312) scale(1.15)`);
    let raf = 0, t0 = performance.now(), arrete = false;
    const image = (now) => {
      if (arrete || !r.scene.isConnected) return;
      const t = (now - t0) / 1000;
      cadrer(r, x);
      eclairer(r, o.fini ? 13 : 8, t);
      A().poser(r.pj, o.fini ? "joie" : (t % 6 < 1.6 ? "salue" : "debout"), t, o.humeur || "content");
      raf = requestAnimationFrame(image);
    };
    if (o.statique) { image(performance.now()); arrete = true; cancelAnimationFrame(raf); return () => {}; }
    raf = requestAnimationFrame(image);
    return () => { arrete = true; cancelAnimationFrame(raf); };
  }

  /* ---------- Mode semaine ---------- */
  function jouer(vueEl, ctx) {
    const r = monter(vueEl, ctx);
    if (!r) { ctx.resoudre(null); ctx.onFin(); return () => {}; }
    const { scene } = r;
    const L = A().LIEUX_X;
    const ctrl = scene.querySelector("#sc-ctrl"), hud = scene.querySelector("#sc-hud"), actEl = scene.querySelector("#sc-act");
    const vn = scene.querySelector("#sc-vn"), mj = scene.querySelector("#sc-mj"), over = scene.querySelector("#sc-overlay");
    const strip = vueEl.querySelector("#sc-strip"), tete = vueEl.querySelector("#sc-tete");
    let resolu = null, humeur = ctx.humeur || "content";
    let P = plans(ctx.blocs, { dialogue: ctx.dialogue, examen: ctx.examen, revision: ctx.revision, diner: ctx.diner });
    if (!ctx.dialogue) resolu = ctx.resoudre(null);
    let i = 0, t = 0, tAnim = 0, tFx = 0, vit = ctx.vitesse || 2, pause = false, attente = false, arrete = false, raf = 0, last = performance.now();
    let x = L.maison + 70, dir = 1, entre = -1, hudTxt = "";
    const vehicules = [];

    ctrl.hidden = false; tete.hidden = false; actEl.hidden = false;
    scene.classList.add("anime");
    const majCtrl = () => {
      ctrl.querySelectorAll("[data-v]").forEach((b) => b.classList.toggle("on", Number(b.dataset.v) === vit));
      ctrl.querySelector('[data-sc="pause"]').textContent = pause ? "▶" : "⏸";
    };
    majCtrl();
    const redessinerBandeau = (blocs) => strip.querySelectorAll(".js-barre").forEach((el, jj) => {
      el.innerHTML = blocs.filter((b) => b.j === jj).map((b) => `<i class="t-${b.type}" style="left:${((b.h - 7) / 16) * 100}%;width:${(b.n / 16) * 100}%"></i>`).join("");
    });
    redessinerBandeau(ctx.blocs);

    function terminer() {
      if (arrete) return;
      arrete = true;
      cancelAnimationFrame(raf);
      scene.removeEventListener("click", surClic);
      if (!resolu) resolu = ctx.resoudre(null);
      ctx.onFin();
    }
    function surClic(e) {
      const b = e.target.closest("[data-sc]");
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.sc === "passer") { terminer(); return; }
      if (b.dataset.sc === "pause") pause = !pause;
      if (b.dataset.sc === "v") { vit = Number(b.dataset.v); ctx.vitesseChoisie && ctx.vitesseChoisie(vit); }
      majCtrl();
    }
    scene.addEventListener("click", surClic);

    function suivant() { i++; t = 0; entre = -1; }

    /* --- Dialogue façon roman visuel --- */
    function dialogue(d) {
      attente = true;
      const pn = ctx.pnj[d.pnj] || ctx.pnj.narrateur;
      actEl.textContent = pn.look ? "💬 " + pn.nom : "💬 Imprévu";
      entrer(r, d.lieu, { look: ctx.look, pnj: ctx.pnj, act: d.lieu === "chambre" ? "loisir" : "", titre: "", formule: ctx.formule, parent: d.pnj === "parent", coloc: d.pnj === "jade" });
      vue(r, "int");
      const portrait = (look, o, cote) => look ? `<div class="vn-perso ${cote}"><svg viewBox="-42 -152 84 116"><g ${cote === "droite" ? 'transform="scale(-1,1)"' : ""}>${A().perso(look, o)}</g></svg></div>` : "";
      vn.innerHTML = `<div class="vn">${portrait(pn.look, pn.o, "gauche")}${portrait(ctx.look, {}, "droite")}
        <div class="vn-boite"><div class="vn-nom">${pn.look ? `${esc(pn.nom)} <small>${esc(pn.role || "")}</small>` : "📖 Ta semaine"}</div>
          <p class="vn-texte"></p><div class="vn-choix"></div><div class="vn-suite">Clique pour continuer ▼</div></div></div>`;
      vn.classList.add("on");
      const pG = A().lier(vn.querySelector(".vn-perso.gauche g")), pD = A().lier(vn.querySelector(".vn-perso.droite g"));
      const texte = vn.querySelector(".vn-texte"), choixEl = vn.querySelector(".vn-choix"), suite = vn.querySelector(".vn-suite"), nom = vn.querySelector(".vn-nom");
      let parleur = "pnj", complet = true, cible = "", n = 0, apres = null;
      vn._anim = (tt) => {
        if (!complet) { n += 0.75; texte.textContent = cible.slice(0, Math.floor(n)); if (n >= cible.length) { complet = true; suite.hidden = !apres; } }
        A().poser(pG, "debout", tt, !complet && parleur === "pnj" ? "parle" : "content");
        A().poser(pD, "debout", tt, !complet && parleur === "joueur" ? "parle" : humeur);
      };
      const dire = (qui, txt, ensuite, classe = "") => {
        parleur = qui; cible = txt; n = 0; complet = false; apres = ensuite;
        texte.className = "vn-texte " + classe; texte.textContent = ""; suite.hidden = true;
        if (qui === "joueur") nom.innerHTML = "Toi";
        else if (qui === "pnj") nom.innerHTML = pn.look ? `${esc(pn.nom)} <small>${esc(pn.role || "")}</small>` : "📖 Ta semaine";
        else nom.innerHTML = "🎲 Résultat";
      };
      vn.onclick = (e) => {
        e.stopPropagation();
        if (e.target.closest("[data-vc]")) return;
        if (!complet) { n = cible.length; return; }
        if (apres) { const f = apres; apres = null; f(); }
      };
      const lignes = d.lignes.slice();
      const ligneSuivante = () => {
        if (lignes.length) { dire("pnj", lignes.shift(), ligneSuivante); return; }
        suite.hidden = true;
        choixEl.innerHTML = d.choix.map((c, k) => `<button type="button" data-vc="${k}">${c.risque ? "🎲 " : ""}${esc(c.t)}</button>`).join("");
      };
      choixEl.onclick = (e) => {
        const b = e.target.closest("[data-vc]"); if (!b) return;
        e.stopPropagation();
        const k = Number(b.dataset.vc);
        choixEl.innerHTML = "";
        resolu = ctx.resoudre(k);
        humeur = ctx.humeurApres ? ctx.humeurApres() : humeur;
        const etapes = [];
        const rep = d.choix[k].rep;
        if (rep && pn.look) etapes.push(() => dire("pnj", rep, () => etapes.shift()()));
        if (resolu.issue) etapes.push(() => dire("issue", resolu.issue.m, () => etapes.shift()(), resolu.issue.ok ? "ok" : "ko"));
        etapes.push(() => {
          const chips = puces(resolu.eff || {});
          choixEl.innerHTML = `${chips ? `<div class="chips">${chips}</div>` : ""}<button type="button" data-vc="go" class="vn-go">Continuer ▶</button>`;
          suite.hidden = true;
          choixEl.querySelector(".vn-go").onclick = (ev) => {
            ev.stopPropagation();
            fermerVn();
            const reprendre = () => {
              // La suite de la semaine suit l'horaire réel (après le choix), à partir du moment du dialogue.
              const neuf = plans(resolu.blocs, { dialogue: { jour: P[i].j }, examen: ctx.examen, revision: ctx.revision, diner: ctx.diner }, P[i].j);
              P = P.slice(0, i + 1).concat(neuf.slice(neuf.findIndex((x) => x.k === "dialogue") + 1));
              redessinerBandeau(resolu.blocs);
              attente = false; suivant();
            };
            if (resolu.jeu) lancerJeu(resolu.jeu, reprendre); else reprendre();
          };
        });
        dire("joueur", d.choix[k].t, () => etapes.shift()());
      };
      ligneSuivante();
    }
    function fermerVn() { vn.classList.remove("on"); vn.innerHTML = ""; vn._anim = null; vn.onclick = null; }
    function puces(e) {
      const p = (v, ico, suf = "") => (v ? `<span class="chip ${v > 0 ? "pos" : "neg"}">${v > 0 ? "+" : "−"}${Math.abs(Math.round(v))}${suf} ${ico}</span>` : "");
      const n = (v, txt) => (v ? `<span class="chip neu">${v > 0 ? "+" : "−"}${Math.abs(v)} ${txt}</span>` : "");
      return p(e.energie, "⚡") + p(e.moral, "🙂") + p(e.argent, "💵", " $") + p(e.prep, "📚") + n(e.travail, "h d'emploi 💼") + n(e.etude, "h d'étude ✏️") + n(e.temps, "h de ton temps ⏱️") + (e.stageEte ? `<span class="chip pos">Stage d'été 🚀</span>` : "");
    }

    /* --- Mini-jeux --- */
    function lancerJeu(type, ensuite) {
      attente = true;
      actEl.textContent = { revision: "📚 Révision", rush: "🏪 Rush", diner: "🍽️ Dîner" }[type] || "🎮";
      const fini = (res) => {
        mj.classList.remove("on"); mj.innerHTML = "";
        const msg = res == null ? null : ctx.appliquerJeu(type, res);
        if (msg) particule(r, msg, 500, 120, "gros texte");
        ensuite();
      };
      if (type === "revision") VIEJEUX.revision(mj, fini, ctx.examenTitre || "Révision express");
      else if (type === "rush") VIEJEUX.rush(mj, fini);
      else VIEJEUX.diner(mj, fini);
    }

    /* --- Examen : copie, note qui monte, tampon --- */
    function examen() {
      attente = true;
      const ep = ctx.epreuve();
      if (!ep) { attente = false; suivant(); return; }
      const verdict = ep.n >= 85 ? "Excellent !" : ep.n >= 70 ? "Réussi" : ep.n >= 60 ? "De justesse" : "Échec 😬";
      over.innerHTML = `<div class="copie"><span class="copie-ico">📝</span><b>${esc(ep.t)}</b><strong class="note">0 %</strong><span class="tampon ${ep.n >= 60 ? "ok" : "ko"}">${verdict}</span></div>`;
      over.classList.add("on");
      const t0 = performance.now(), note = over.querySelector(".note");
      let tampon = false, ferme = false;
      const fermer = () => { if (ferme) return; ferme = true; over.classList.remove("on"); over.onclick = null; attente = false; suivant(); };
      over.onclick = (e) => { e.stopPropagation(); if (performance.now() - t0 > 700) fermer(); };
      over._anim = (now) => {
        const k = Math.min(1, (now - t0) / 1000);
        note.textContent = Math.round(ep.n * k) + " %";
        if (k >= 1 && !tampon) { tampon = true; over.querySelector(".tampon").classList.add("on"); if (ep.n >= 80) for (let q = 0; q < 8; q++) setTimeout(() => particule(r, hasard(["⭐", "🌟", "✨"]), 300 + Math.random() * 400, 120 + Math.random() * 80, "gros"), q * 80); }
        if (now - t0 > 2800) { over._anim = null; fermer(); }
      };
    }

    function vehicule() {
      const type = Math.random() < 0.3 ? "bus" : Math.random() < 0.2 ? "velo" : "auto";
      const sens = Math.random() < 0.5 ? 1 : -1;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.innerHTML = A().vehicule(type);
      r.vehicules.appendChild(g);
      vehicules.push({ g, x: sens > 0 ? r.camX - 150 : r.camX + r.vw + 150, v: sens * (type === "bus" ? 220 : type === "velo" ? 120 : 330), y: sens > 0 ? 392 : 360, sens });
    }

    function hudMaj(j, h, act, titre) {
      const d = ctx.date(j), hh = Math.floor(h) % 24, mm = Math.floor(((h % 1) * 60) / 15) * 15;
      const txt = `Semaine ${ctx.w} · ${JOURS_COURTS[j]} ${d.getDate()} ${MOIS[d.getMonth()]} · ${hh}:${String(mm).padStart(2, "0")}`;
      if (txt !== hudTxt) { hudTxt = txt; hud.textContent = txt; }
      const a = `${ACT[act] || "🙂"} ${titre || { reveil: "Réveil", dodo: "Dodo", loisir: "Temps libre", marche: "En route", examen: "Examen", cours: "Cours", labo: "Labo", stage: "Stage", etude: "Étude", travail: "Au travail", sport: "Sport", sorties: "Avec des amis" }[act] || ""}`;
      if (actEl.textContent !== a) actEl.textContent = a;
      tete.style.left = ((j + clamp((Math.min(h, 23) - 7) / 16, 0, 1)) / 7) * 100 + "%";
      strip.querySelectorAll(".js-jour").forEach((c, k) => { c.classList.toggle("fait", k < j); c.classList.toggle("en-cours", k === j); });
    }

    function image(now) {
      if (arrete) return;
      if (!scene.isConnected) { arrete = true; return; }
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now; tAnim += dt;
      raf = requestAnimationFrame(image);
      if (vn._anim) vn._anim(tAnim);
      if (over._anim) over._anim(now);
      if (r.intPnj.length) r.intPnj.forEach((p) => A().poser(p.r, p.pose, tAnim, p.pose === "parle" || p.pose === "explique" ? "parle" : "content"));
      if (pause || attente) return;
      const sh = P[i];
      if (!sh) { terminer(); return; }
      if (entre !== i) {
        entre = i;
        if (sh.k === "dialogue") { dialogue(ctx.dialogue); return; }
        if (sh.k === "jeu") { lancerJeu(sh.jeu, () => { attente = false; suivant(); }); return; }
        if (sh.k === "ext") { vue(r, "ext"); dir = L[sh.a] > L[sh.de] ? 1 : -1; x = L[sh.de] + 40 * dir; }
        if (sh.k === "int" || sh.k === "examen") {
          const type = sh.k === "examen" ? "examen" : sh.lieu;
          entrer(r, type, { look: ctx.look, pnj: ctx.pnj, act: sh.act, titre: sh.titre, formule: formuleDe(sh.titre, ctx.profil), couleur: "#4f86ec" });
          vue(r, "int");
        }
      }
      t += dt * vit;
      const k = clamp(t / (sh.d || 1), 0, 1);
      const h = lerp(sh.h0, sh.h1, k);
      eclairer(r, h, tAnim);
      if (sh.k === "ext") {
        const x0 = L[sh.de] + 40 * dir, x1 = L[sh.a] - 40 * dir;
        x = lerp(x0, x1, k);
        r.joueurExt.setAttribute("transform", `translate(${x.toFixed(1)},312) scale(${(1.15 * dir).toFixed(2)},1.15)`);
        A().poser(r.pj, ctx.pressé ? "court" : "marche", tAnim, humeur);
        cadrer(r, x);
        if (Math.random() < dt * 0.9) vehicule();
        hudMaj(sh.j, h, "marche", "En route");
      } else if (sh.k === "int" || sh.k === "examen") {
        const pose = sh.k === "examen" ? "ecrit" : r.intInfo.joueur.pose;
        A().poser(r.intPj, pose, tAnim, sh.act === "dodo" ? "neutre" : humeur);
        const ballon = r.int.querySelector("#ballon");
        if (ballon) { const kk = Math.abs(Math.sin((tAnim + 0.3) * 5)); ballon.setAttribute("transform", `translate(${(560 + 70 * Math.sin(tAnim * 2.5)).toFixed(1)},${(150 - kk * 60).toFixed(1)})`); }
        const aig = r.int.querySelector(".aiguille");
        if (aig) aig.setAttribute("transform", `rotate(${(h * 30) % 360} 840 60)`);
        if (tAnim - tFx > 0.5) {
          tFx = tAnim;
          const pos = { classe: [400, 210], examen: [400, 210], labo: [420, 150], info: [420, 210], stage: [420, 160], biblio: [330, 210], chambre: sh.act === "dodo" ? [640, 170] : [600, 200], cafe: [670, 200], gym: [560, 150], travail: [660, 170] }[sh.k === "examen" ? "examen" : sh.lieu] || [500, 200];
          particule(r, hasard(FX[sh.act] || FX[sh.k === "examen" ? "etude" : "cours"] || ["✨"]), pos[0] + Math.random() * 40 - 20, pos[1]);
        }
        hudMaj(sh.j, h, sh.k === "examen" ? "examen" : sh.act, sh.k === "examen" ? "Examen" : sh.titre);
      }
      for (let q = vehicules.length - 1; q >= 0; q--) {
        const v = vehicules[q];
        v.x += v.v * dt * Math.min(vit, 2);
        v.g.setAttribute("transform", `translate(${v.x.toFixed(1)},${v.y}) scale(${v.sens},1)`);
        if (v.x < r.camX - 300 || v.x > r.camX + r.vw + 300) { v.g.remove(); vehicules.splice(q, 1); }
      }
      if (k >= 1) {
        if (sh.k === "examen") { examen(); return; }
        suivant();
      }
    }
    cadrer(r, x);
    raf = requestAnimationFrame(image);
    return terminer;
  }

  window.VIESCENE = { html, repos, jouer, plans };
})();
