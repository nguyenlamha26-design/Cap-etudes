/* Page « Méthodes d'étude » : fiches illustrées, choix selon son problème et trois outils (minuterie, plan de révision, fiches). */
(function () {
  const { esc, store } = UI;
  const M = CE.METHODES, PREUVE = CE.METHODES_PREUVE;
  const JOUR = 864e5;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const aujourdhui = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const lireDate = (t) => { const [a, m, j] = t.split("-").map(Number); return new Date(a, m - 1, j); };
  const joli = (d) => new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long" }).format(d);

  /* Minuterie : gardée hors de la page pour continuer si on change d'onglet. */
  const T = { mode: "travail", reste: 25 * 60, fin: 0, blocs: 0 };
  const DUREE = { travail: 25 * 60, pause: 5 * 60, longue: 20 * 60 };
  const NOM = { travail: "Travail", pause: "Pause courte", longue: "Longue pause" };
  function sonner() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [660, 880].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.15, a.currentTime + i * 0.25); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + i * 0.25 + 0.4); o.connect(g).connect(a.destination); o.start(a.currentTime + i * 0.25); o.stop(a.currentTime + i * 0.25 + 0.45); });
    } catch { /* pas de son */ }
  }

  /* Plan de révisions espacées : de plus en plus rapprochées de l'examen, sans jour en double. */
  function plan(examen, depuis) {
    const n = Math.round((examen - depuis) / JOUR);
    if (n < 1) return [];
    const quoi = [["Première révision", "Relis une fois, puis fais tes fiches et tes questions."], ["Teste-toi", "Fiches et questions, livre fermé. Note ce que tu rates."], ["Examen blanc", "Chronométré, sans notes. Corrige et classe tes erreurs."], ["Points faibles", "Seulement ce que tu as raté. Explique-le à voix haute."], ["Révision légère", "30 minutes de fiches, puis une vraie nuit de sommeil."]];
    const jours = [1, 0.6, 0.35, 0.17].map((k) => Math.max(1, Math.round(n * k))).concat(1);
    const vus = new Set(), r = [];
    jours.forEach((avant, i) => { const j = i === 0 ? n : avant; if (!vus.has(j) && (j !== 1 || i === 4 || n === 1)) { vus.add(j); r.push({ d: new Date(examen.getFullYear(), examen.getMonth(), examen.getDate() - j), avant: j, t: quoi[i][0], x: quoi[i][1] }); } });
    return r;
  }
  const DELAIS = [1, 3, 7, 14, 30];

  function monter(vue, ouverte) {
    let minuterie = null, courante = null, retournee = false;
    const $ = (q) => vue.querySelector(q);
    const fiches = () => store.get("methodes:fiches", []);

    vue.innerHTML = `<div class="methodes">
      <section class="panel mt-probleme"><h2 class="h3">Mon problème, c'est…</h2><div class="mt-pb">${CE.METHODES_PROBLEMES.map((x, i) => `<button type="button" class="mt-p" data-pb="${i}" aria-pressed="false">${esc(x.t)}</button>`).join("")}</div></section>
      <div class="mt-grille">${M.map((m, i) => `<article class="panel mt-carte" id="m-${m.id}" style="--i:${i}"><div class="mt-dessin">${DESSIN(m.id)}</div>
        <div class="mt-corps"><span class="badge ${PREUVE[m.preuve].c}" title="${esc(PREUVE[m.preuve].d)}">${PREUVE[m.preuve].t}</span><h2>${esc(m.nom)}</h2><p class="mt-autre">${esc(m.autre)} · ${esc(m.temps)}</p><p class="mt-acc">${esc(m.accroche)}</p>
        <details ${ouverte === m.id ? "open" : ""}><summary>Comment faire</summary><p>${esc(m.principe)}</p><ol>${m.etapes.map((e) => `<li>${esc(e)}</li>`).join("")}</ol><p><b>Exemple.</b> ${esc(m.exemple)}</p><p><b>Quand ?</b> ${esc(m.quand)}</p><p class="mt-piege">${ICO("alerte")} <span><b>Le piège :</b> ${esc(m.piege)}</span></p></details></div></article>`).join("")}</div>
      <h2 class="jeu-titre">Trois outils pour commencer</h2>
      <div class="mt-outils">
        <section class="panel mt-outil"><h3>${ICO("chrono")} Minuterie Pomodoro</h3>
          <div class="pomo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" class="arc" id="p-arc"/></svg><div><b id="p-temps" role="timer"></b><span id="p-mode"></span></div></div>
          <p class="small muted" id="p-blocs"></p><div class="row-actions"><button type="button" class="btn" data-p="go"></button><button type="button" class="btn ghost" data-p="passer">Passer</button><button type="button" class="btn ghost" data-p="zero">Remettre à zéro</button></div></section>
        <section class="panel mt-outil"><h3>${ICO("calendrier")} Plan de révision espacée</h3>
          <div class="form"><label>Examen de <input id="r-nom" maxlength="60" placeholder="ex. chimie"></label><label>Date de l'examen <input type="date" id="r-date"></label></div><div id="r-plan"></div></section>
        <section class="panel mt-outil mt-fiches"><h3>${ICO("cartes")} Mes fiches</h3><div id="f-zone"></div>
          <form id="f-form" class="form"><label>Question <input id="f-q" maxlength="200" required placeholder="ex. Capitale de l'Australie ?"></label><label>Réponse <input id="f-r" maxlength="300" required placeholder="Canberra"></label><button class="btn ghost" type="submit">Ajouter la fiche</button></form>
          <details><summary>Toutes mes fiches</summary><ul id="f-liste" class="f-liste"></ul></details></section>
      </div>
      <p class="small muted">Les niveaux « preuve forte », « modérée » et « peu efficace » suivent une synthèse de recherches en psychologie : <a href="${CE.METHODES_SOURCE.u}" target="_blank" rel="noopener">${esc(CE.METHODES_SOURCE.t)}</a>. Les « outils pratiques » n'y sont pas évalués. Tes fiches et ton plan restent dans ton navigateur, ou dans ton compte si tu es connecté.</p>
      <p><a class="btn" href="#/vie?vue=simulation">${ICO("manette")} Essayer ces méthodes dans la simulation</a></p></div>`;

    /* --- Minuterie --- */
    const restant = () => (T.fin ? Math.max(0, Math.ceil((T.fin - Date.now()) / 1000)) : T.reste);
    function changer(mode) { T.mode = mode; T.reste = DUREE[mode]; T.fin = 0; }
    function pomo() {
      let r = restant();
      if (T.fin && r <= 0) { sonner(); if (T.mode === "travail") { T.blocs++; changer(T.blocs % 4 === 0 ? "longue" : "pause"); } else changer("travail"); r = T.reste; }
      $("#p-temps").textContent = `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`;
      $("#p-mode").textContent = NOM[T.mode];
      $("#p-arc").style.strokeDashoffset = String(100 * (1 - r / DUREE[T.mode]));
      $("#p-blocs").textContent = T.blocs ? `${T.blocs} bloc${T.blocs > 1 ? "s" : ""} terminé${T.blocs > 1 ? "s" : ""}. Longue pause après chaque série de quatre.` : "Une seule tâche, téléphone dans une autre pièce.";
      $('[data-p="go"]').textContent = T.fin ? "Pause" : r < DUREE[T.mode] ? "Reprendre" : "Démarrer";
    }
    minuterie = setInterval(pomo, 500);

    /* --- Plan de révision --- */
    const pr = store.get("methodes:plan", {});
    if (pr.nom) $("#r-nom").value = pr.nom;
    $("#r-date").min = iso(new Date(aujourdhui().getTime() + 1.5 * JOUR));
    $("#r-date").value = pr.date && lireDate(pr.date) > aujourdhui() ? pr.date : iso(new Date(aujourdhui().getTime() + 14.5 * JOUR));
    function dessinerPlan() {
      const v = $("#r-date").value, depuis = pr.date === v && pr.depuis ? lireDate(pr.depuis) : aujourdhui();
      const etapes = v ? plan(lireDate(v), depuis) : [];
      $("#r-plan").innerHTML = etapes.length ? `<ol class="r-liste">${etapes.map((e, i) => `<li class="${e.d < aujourdhui() ? "passe" : iso(e.d) === iso(aujourdhui()) ? "jour" : ""}" style="--i:${i}"><time>${joli(e.d)}</time><b>${e.t}</b><span>${e.x}</span></li>`).join("")}<li class="examen"><time>${joli(lireDate(v))}</time><b>Examen${$("#r-nom").value.trim() ? " : " + esc($("#r-nom").value.trim()) : ""}</b><span>Tu es prêt.</span></li></ol>` : `<p class="small muted">Choisis une date à venir.</p>`;
    }
    const garderPlan = () => { const v = $("#r-date").value; if (pr.date !== v) { pr.date = v; pr.depuis = iso(aujourdhui()); } pr.nom = $("#r-nom").value.trim(); store.set("methodes:plan", pr); dessinerPlan(); };
    $("#r-date").onchange = garderPlan; $("#r-nom").oninput = garderPlan;

    /* --- Fiches (boîtes de Leitner) --- */
    function dessinerFiches() {
      const F = fiches(), dues = F.filter((f) => f.due <= iso(aujourdhui()));
      courante = dues[0] || null;
      $("#f-zone").innerHTML = `<div class="boites">${DELAIS.map((d, i) => `<span><b>${F.filter((f) => f.b === i).length}</b>${d === 1 ? "1 jour" : d + " jours"}</span>`).join("")}</div>
        ${courante ? `<button type="button" class="fiche-c ${retournee ? "verso" : ""}" data-f="tourner"><span class="face">${esc(courante.q)}</span><span class="face dos">${esc(courante.r)}</span></button>
        <div class="row-actions">${retournee ? `<button type="button" class="btn" data-f="su">Je le savais</button><button type="button" class="btn ghost" data-f="rate">Pas encore</button>` : `<span class="small muted">Cherche la réponse dans ta tête, puis clique sur la fiche. ${dues.length} à revoir aujourd'hui.</span>`}</div>`
        : `<p class="small muted">${F.length ? `Rien à revoir aujourd'hui. Prochaine révision : ${joli(lireDate(F.map((f) => f.due).sort()[0]))}.` : "Ajoute ta première fiche : une question courte, une réponse courte."}</p>`}`;
      $("#f-liste").innerHTML = F.length ? F.map((f, i) => `<li><span><b>${esc(f.q)}</b> ${esc(f.r)}</span><button type="button" class="icon" data-suppr="${i}" aria-label="Supprimer la fiche">✕</button></li>`).join("") : `<li class="muted small">Aucune fiche.</li>`;
    }
    $("#f-form").onsubmit = (e) => {
      e.preventDefault();
      const q = $("#f-q").value.trim(), r = $("#f-r").value.trim(); if (!q || !r) return;
      store.set("methodes:fiches", fiches().concat({ id: Date.now(), q, r, b: 0, due: iso(aujourdhui()) }));
      e.target.reset(); $("#f-q").focus(); dessinerFiches();
    };

    vue.onclick = (e) => {
      const pb = e.target.closest("[data-pb]"), p = e.target.closest("[data-p]"), f = e.target.closest("[data-f]"), x = e.target.closest("[data-suppr]");
      if (pb) {
        const actif = pb.getAttribute("aria-pressed") === "true", m = actif ? null : CE.METHODES_PROBLEMES[Number(pb.dataset.pb)].m;
        vue.querySelectorAll("[data-pb]").forEach((b) => { const on = b === pb && !actif; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
        M.forEach((y, i) => { const c = $("#m-" + y.id), rang = m ? m.indexOf(y.id) : -1; c.classList.toggle("conseil", rang >= 0); c.classList.toggle("efface", !!m && rang < 0); c.style.order = rang >= 0 ? rang - 20 : i; });
      } else if (p) {
        if (p.dataset.p === "go") { if (T.fin) { T.reste = restant(); T.fin = 0; } else T.fin = Date.now() + T.reste * 1000; }
        else if (p.dataset.p === "passer") changer(T.mode === "travail" ? "pause" : "travail");
        else { changer("travail"); T.blocs = 0; }
        pomo();
      } else if (f && courante) {
        if (f.dataset.f === "tourner") {
          retournee = !retournee;
          $(".fiche-c").classList.toggle("verso", retournee);
          setTimeout(() => $("#f-zone") && dessinerFiches(), X() ? 380 : 0);
          return;
        }
        const su = f.dataset.f === "su", b = su ? Math.min(DELAIS.length - 1, courante.b + 1) : 0;
        const due = iso(new Date(aujourdhui().getFullYear(), aujourdhui().getMonth(), aujourdhui().getDate() + DELAIS[su ? b : 0]));
        store.set("methodes:fiches", fiches().map((y) => (y.id === courante.id ? Object.assign(y, { b, due }) : y)));
        retournee = false; dessinerFiches();
      } else if (x) { store.set("methodes:fiches", fiches().filter((_, i) => i !== Number(x.dataset.suppr))); retournee = false; dessinerFiches(); }
    };
    const X = () => VIE.outils.animOn();
    pomo(); dessinerPlan(); dessinerFiches();
    if (ouverte && $("#m-" + ouverte)) setTimeout(() => { const c = $("#m-" + ouverte); if (c) { c.classList.add("conseil"); c.scrollIntoView({ block: "center" }); } }, 60);
    return () => { clearInterval(minuterie); vue.onclick = null; };
  }

  window.METHODES = { monter, _plan: plan };
})();
