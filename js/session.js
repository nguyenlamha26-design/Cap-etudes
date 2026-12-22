/* Simulation-jeu d'une session, sur le modèle de la simulation d'Odyssa : on choisit un scénario, puis chaque
   semaine on prend une décision, on encaisse une surprise, on vit la semaine et on lit son bilan.
   Phases : intro → decision → resultat → (surprise) → film → bilan → … → fin. */
(function () {
  const { esc, store, fmt, num } = UI;
  const V = CE.VIE, H = CE.HISTOIRES, J = CE.JEU, M = CE.METHODES;
  const X = VIE.outils, { clamp, alea } = X;
  const MARGE = -1500;                       // découvert maximal avant de devoir arrêter la session
  const auHasard = (t) => t[Math.floor(Math.random() * t.length)];
  const methode = (id) => M.find((m) => m.id === id) || M[M.length - 1];

  /* =============================== Moteur =============================== */
  const SPECIAUX = {
    rentree: { t: "Première semaine : accueil, initiations et activités de la rentrée.",
      choix: [{ t: "Participer à tout", e: { moral: 10, energie: -5, argent: -40, temps: 6 }, sage: true }, { t: "Passer ton tour et t'installer", e: { moral: -3, prep: 2 } }] },
    relache: { t: "Semaine de relâche : pas de cours cette semaine !",
      choix: [{ t: "Repos et rattrapage", e: { energie: 20, prep: 8, moral: 4 }, sage: true }, { t: "Travailler à temps plein (30 h)", e: { travail: 30, energie: -4, moral: -2 } }, { t: "Partir quelques jours avec des amis (350 $)", e: { argent: -350, moral: 18, energie: 8 } }] },
  };
  const TITRES = {
    rentree: "La rentrée", relache: "La semaine de relâche", quart: "Un quart de plus ?", grippe: "Trois jours de grippe", equipe: "Le coéquipier fantôme", cell: "L'écran brisé", party: "Jeudi soir", atelier: "Un atelier gratuit",
    bourse: "Bonne nouvelle de la Fondation", club: "On recrute !", quiz: "Quiz surprise", visite: "La fête de ta grand-mère", stage: "Un stage pour l'été", loyer: "Une chambre vide", nuit: "3 h du matin", voisins: "Les voisins font la fête",
    transport: "Grève des transports", triche: "« Tu veux copier ? »", concours: "300 $ à gagner", benevolat: "Un samedi pour les autres", coeur: "Un coup de cœur", famille: "Le déménagement", solde: "−40 % aujourd'hui seulement",
    procrastination: "Dix pages pour lundi", notebasse: "Une note décevante", tuteur: "Et si tu enseignais ?", velo: "Ton vélo a disparu", stress: "Le sommeil qui fuit", jeu: "Le jeu que tu attendais", frigo: "Le frigo vide", horaire: "Cours ou quart ?",
    dissert: "La dissertation critique", abandon: "Garder tous tes cours ?", portes: "Portes ouvertes", intercegep: "Les Intercollégiaux", pedago: "Journée sans cours", coter: "La fameuse cote R", permis: "Le permis de conduire",
    auxiliaire: "Un poste d'auxiliaire", rapport: "Vingt pages pour vendredi", hackathon: "48 heures pour coder", greve: "Vote de grève", cinqasept: "Le 5 à 7", bourserecherche: "Une bourse de recherche", examblanc: "Les anciens examens", echange: "Étudier à l'étranger",
    hausse: "Hausse de loyer", patron: "Une promotion", match: "Premier match", entrevue: "L'entrevue", rendezvous: "Deuxième rendez-vous", plagiat: "Comité de discipline", finale: "La grande finale", prof: "Avant l'examen",
    eq1: "L'équipe se forme", eq2: "Ça se gâte dans l'équipe", eq3: "Le grand oral", maya1: "Un café avec Maya", maya2: "Maya ne va pas bien", maya3: "Un duo pour les finaux", job1: "Les samedis de la mi-session", job2: "Le grand rush", job3: "Le bilan de ton patron",
    coloc1: "La vaisselle", coloc2: "Un party la veille de l'examen", coloc3: "On renouvelle le bail ?", fam1: "Le souper du dimanche", fam2: "Ton petit frère et les maths", fam3: "Avant les finaux", doute1: "Suis-je au bon endroit ?", doute2: "Chez la conseillère", doute3: "Le moment de décider",
  };
  /* Semaine sans imprévu : on choisit sa priorité. */
  const PRIORITES = {
    etude: { t: "Étudier 8 heures de plus", m: "Tu prends de l'avance pendant que tout est calme.", l: "Les semaines calmes sont les meilleures pour prendre de l'avance." },
    argent: { t: "Faire 8 heures d'emploi de plus", m: "Ton compte remonte, tes soirées raccourcissent.", l: "Ajoute des heures d'emploi dans les semaines sans évaluation, jamais avant un examen." },
    social: { t: "Passer du temps avec tes amis", m: "Tu ris, tu décroches, tu reviens plus léger.", l: "Le moral est un carburant : une semaine sans plaisir coûte cher plus tard." },
    repos: { t: "Dormir une heure de plus par nuit", m: "Tu te réveilles avant ton réveille-matin. Miracle.", l: "Une heure de sommeil de plus améliore l'attention et la mémoire dès le lendemain." },
    sport: { t: "Bouger quatre heures de plus", m: "Tes jambes sont lourdes, ta tête est claire.", l: "L'activité physique aide la concentration pendant les heures qui suivent." },
  };

  const scenario = (code) => J.scenarios.find((x) => x.code === code) || perso(code === "perso-uni" ? "uni" : "cegep");
  function perso(niveau) {
    const base = Object.assign({}, X.DEFAUT, store.get("vie:params", {}));
    const p = base.niveau === niveau ? base : Object.assign({}, X.DEFAUT, { niveau, profil: niveau === "uni" ? "uni-genie" : "cegep-sciences" }, niveau === "uni" ? { economies: 4000 } : {});
    const ville = p.ville === "_region" ? "En région" : p.ville;
    return { code: "perso-" + niveau, perso: true, niveau, ico: "👤", titre: "Ma propre situation", lieu: `${V.profils[p.profil].nom.replace(/ \(.*/, "")} · ${ville}`, accroche: "Joue ta vraie vie : ton programme, ton logement, ton emploi et ton budget.",
      intro: "Cette session part de tes propres réglages : programme, logement, emploi, sommeil et budget de l'onglet « Horaire type ». Les imprévus sont tirés au hasard. Vois si ton plan tient la route pendant quinze semaines.",
      difficulte: X.bilan(p).charge > 52 ? 3 : X.bilan(p).charge > 42 ? 2 : 1, objectif: 75, p, etapes: [] };
  }

  function nouvelle(code, niv) {
    const sc = scenario(code), N = J.niveaux[niv], tirage = Math.random();
    const p = Object.assign({}, X.DEFAUT, { etude: null }, sc.p, { niveau: sc.niveau });
    const arcs = ["equipe", "maya", "doute", p.travail > 0 ? "emploi" : null, p.logement === "famille" ? "famille" : "coloc"].filter(Boolean).sort(() => Math.random() - 0.5).slice(0, sc.perso ? 3 : 2);
    const argent = Math.round((num(p.economies) || 0) * N.argent / 10) * 10;
    return { v: 2, code, niv, climat: tirage < 0.25 ? "douce" : tirage < 0.7 ? "normale" : "chargee", p, w: 1, phase: "intro",
      energie: 72 + N.energie, moral: 70, argent, depart: argent, prep: 58, bonus: 0, sportFixe: 0, sem: {}, notes: [], stageEte: false,
      vus: [], suites: [], histoires: arcs, arcs: {}, rel: {}, fins: {}, lecons: [], journal: [], hist: [], methode: "relecture", usage: {}, suite: 0,
      evt: null, res: null, surprise: null, bilan: null, geste: null, fin: null };
  }
  const objectif = (s) => scenario(s.code).objectif + J.niveaux[s.niv].objectif;
  const climat = (s) => J.climats.find((c) => c.k === s.climat);
  const prochaineEval = (w) => Object.keys(J.evaluations).map(Number).find((x) => x >= w);
  const moyenne = (s) => { const n = s.notes.filter((x) => x.poids); const t = n.reduce((a, x) => a + x.poids, 0); return t ? n.reduce((a, x) => a + x.n * x.poids, 0) / t : null; };

  /* Décision de la semaine : étape du scénario, suite d'un choix, histoire en cours, imprévu ou priorité. */
  function tirerDecision(s) {
    const w = s.w, sc = scenario(s.code);
    if (w === 1) return "rentree";
    if (w === V.relache) return "relache";
    const e = sc.etapes.findIndex((x) => x.w === w);
    if (e >= 0) return "sc:" + e;
    const i = s.suites.findIndex((x) => x.w <= w);
    if (i >= 0) return s.suites.splice(i, 1)[0].id;
    const dues = H.etapes.filter((x) => s.histoires.includes(x.arc) && !s.vus.includes(x.id) && w >= x.semaine && w <= x.semaine + 3 && (!x.si || x.si(s, s.p))).sort((a, b) => a.semaine - b.semaine);
    if (dues.length && (w > dues[0].semaine || Math.random() < 0.8)) return dues[0].id;
    const pool = Math.random() < 0.12 ? [] : V.evenements.filter((x) => !x.seulementSuite && !s.vus.includes(x.id) && (!x.si || x.si(s.p)) && (!x.de || w >= x.de) && (!x.a || w <= x.a) && (!x.rare || Math.random() < 0.35));
    if (pool.length) return auHasard(pool).id;
    return "prio:" + Object.keys(PRIORITES).sort(() => Math.random() - 0.5).slice(0, 3).join(",");
  }

  /* Décrit une décision de façon uniforme, quelle que soit sa source. */
  function decision(id) {
    if (id.startsWith("sc:")) throw new Error("scénario requis");
    if (id.startsWith("prio:")) {
      return { id, titre: "Une semaine calme", texte: "Rien d'urgent cette semaine : c'est rare. À quoi veux-tu consacrer ton temps ?", pnj: "narrateur", lieu: "chambre", lignes: [],
        choix: id.slice(5).split(",").map((k) => Object.assign({ e: V.focus[k].e }, PRIORITES[k])) };
    }
    const ev = SPECIAUX[id] || V.evenements.find((x) => x.id === id) || H.etapes.find((x) => x.id === id);
    const d = ev.lignes ? ev : H.dialogues[id] || { pnj: "narrateur", lieu: "chambre", lignes: [] };
    const reps = Array.isArray(d.rep) ? d.rep : [];
    return { id, ico: ev.ico, titre: TITRES[id] || "Imprévu", texte: ev.t, pnj: d.pnj, lieu: d.lieu || "chambre", lignes: d.lignes || [], arc: ev.arc, quiz: ev.quiz,
      choix: ev.choix.map((c, k) => Object.assign({ l: J.lecons[id] }, c, { rep: c.rep || reps[k] || "" })) };
  }
  function decisionDe(s) {
    if (!s.evt.startsWith("sc:")) return decision(s.evt);
    const x = scenario(s.code).etapes[Number(s.evt.slice(3))];
    return { id: s.evt, scenario: true, titre: x.t, texte: x.d, pnj: x.pnj, lieu: x.lieu, lignes: [], choix: x.choix };
  }

  const CUMUL = ["etude", "travail", "temps", "sorties", "sport", "sommeil"];
  /* Applique tout de suite ce qui se voit ; les heures sont gardées pour le calcul de la semaine. */
  function appliquer(s, e = {}) {
    if (e.energie) s.energie = clamp(s.energie + e.energie, 0, 100);
    if (e.moral) s.moral = clamp(s.moral + e.moral, 0, 100);
    // Plus on est préparé, moins un coup de pouce rapporte.
    if (e.prep) s.prep = clamp(s.prep + (e.prep > 0 ? e.prep * clamp((100 - s.prep) / 55, 0.1, 1) : e.prep), 0, 100);
    if (e.argent) s.argent += e.argent;
    if (e.bonus) s.bonus = Math.min(8, s.bonus + e.bonus);
    if (e.sportFixe) s.sportFixe += e.sportFixe;
    if (e.travailFixe) s.p.travail = Math.max(0, s.p.travail + e.travailFixe);
    if (e.stageEte) s.stageEte = true;
    if (e.suite) { const [id, d] = Array.isArray(e.suite) ? e.suite : [e.suite, 1]; if (s.w + d <= V.semaines) s.suites.push({ id, w: s.w + d }); }
    CUMUL.forEach((k) => { if (e[k]) s.sem[k] = (s.sem[k] || 0) + e[k]; });
  }
  function sommer(a, b) {
    const r = Object.assign({}, a);
    Object.entries(b || {}).forEach(([k, v]) => { r[k] = typeof v === "number" && typeof r[k] === "number" ? r[k] + v : v; });
    return r;
  }
  const noter = (s) => clamp(Math.round(30 + 0.62 * s.prep + alea(-3.5, 3.5) - (s.energie < 25 ? 6 : 0)), 0, 100);
  const apprendre = (s, l) => { if (l && !s.lecons.includes(l)) s.lecons.push(l); };

  function choisir(s, k) {
    const d = decisionDe(s), c = d.choix[k];
    let eff = Object.assign({}, c.e), issue = null;
    if (c.risque) {
      const ok = Math.random() < (typeof c.risque.p === "function" ? c.risque.p(s, s.p) : c.risque.p);
      const r = ok ? c.risque.ok : c.risque.ko;
      // « ok » veut parfois dire « ça tourne mal » (plagiat découvert) : le ton suit les effets.
      const poids = (e = {}) => (e.moral || 0) + (e.prep || 0) + (e.energie || 0) + (e.argent || 0) / 20 + (e.stageEte ? 10 : 0);
      issue = { m: r.m, bien: poids(r.e) > poids((ok ? c.risque.ko : c.risque.ok).e) };
      eff = sommer(eff, r.e);
      [r.rel].forEach((x) => x && lier(s, x)); Object.assign(s.fins, r.fin);
    }
    if (d.arc) s.arcs[d.arc] = Object.assign(s.arcs[d.arc] || {}, c.arc);
    if (c.rel) lier(s, c.rel);
    Object.assign(s.fins, c.fin);
    appliquer(s, eff);
    let quiz = null;
    if (d.quiz) { quiz = noter(s); s.notes.push({ w: s.w, t: "Quiz surprise", n: quiz, poids: 0 }); appliquer(s, { moral: quiz >= 75 ? 4 : quiz < 60 ? -4 : 0 }); }
    if (!s.evt.startsWith("prio:")) s.vus.push(s.evt);
    apprendre(s, c.l);
    s.res = { k, t: c.t, m: c.m || "", rep: c.rep || "", note: c.note || "", issue, eff, l: c.l || "", jeu: c.jeu || null, quiz, pnj: d.pnj, lieu: d.lieu, titre: d.titre };
    s.journal.unshift({ w: s.w, t: d.titre, d: c.t, ton: issue ? (issue.bien ? "bon" : "mauvais") : d.scenario ? "scenario" : "info" });
    s.phase = "resultat";
    return s.res;
  }
  function lier(s, rel) { Object.entries(rel).forEach(([k, v]) => (s.rel[k] = clamp((s.rel[k] ?? 50) + v, 0, 100))); }

  function tirerSurprise(s) {
    if (s.w === 1 || s.w === V.relache || Math.random() > J.niveaux[s.niv].surprise) return null;
    const pool = J.surprises.filter((x) => !s.vus.includes(x.id) && (!x.si || x.si(s.p)) && (!x.de || s.w >= x.de) && (!x.a || s.w <= x.a) && (!x.rare || Math.random() < 0.35));
    if (!pool.length) return null;
    const x = auHasard(pool);
    s.vus.push(x.id); s.surprise = x.id; s.phase = "surprise";
    appliquer(s, x.e); apprendre(s, x.l);
    s.journal.unshift({ w: s.w, t: x.t, d: x.d, ton: x.ton });
    return x;
  }

  function effetMethode(s, w = s.w, id = s.methode) {
    const ev = prochaineEval(w);
    const r = methode(id).jeu({ w, dans: ev == null ? 9 : ev - w, energie: s.energie, moral: s.moral, prep: s.prep, suite: id === s.methode ? s.suite : 0, profil: s.p.profil, amis: Math.max(s.rel.maya ?? 50, s.rel.felix ?? 50) });
    const variete = Math.min(0.06, 0.02 * Object.keys(s.usage).filter((k) => k !== "relecture" && k !== id).length);
    return Object.assign({ energie: 0, moral: 0 }, r, { f: r.f + (id === "relecture" ? 0 : variete) });
  }

  /* Calcule la semaine : heures, énergie, préparation, argent, évaluation. Retourne l'horaire réel pour le film. */
  function clore(s) {
    const p = s.p, w = s.w, x = s.sem, relache = w === V.relache, pr = X.profil(p), N = J.niveaux[s.niv];
    const avant = { energie: s.energie, moral: s.moral, prep: s.prep, argent: s.argent };
    const cours = relache ? 0 : X.heuresCours(pr), besoin = X.heuresPerso(pr) * N.besoin * climat(s).besoin;
    const etu = Math.max(0, (relache ? Math.min(X.etude(p), 6) : X.etude(p)) + (x.etude || 0));
    const travail = Math.max(0, p.travail + (x.travail || 0)), sport = Math.max(0, p.sport + s.sportFixe + (x.sport || 0)), sorties = Math.max(0, p.sorties + (x.sorties || 0));
    const dodo = clamp(p.sommeil + (x.sommeil || 0), 4, 11);
    const total = cours + etu + travail + (relache ? 0 : X.trajetH(p)) + X.routine(p) + dodo * 7 + sport + sorties + (x.temps || 0);
    const sommeil = Math.max(3, dodo - Math.max(0, total - 168) / 7), charge = cours + etu + travail;
    const me = effetMethode(s);

    s.energie = clamp(s.energie + (sommeil - 7) * 5 + sport * 1.2 - Math.max(0, travail - 12) - Math.max(0, charge - 50) * 0.6 + me.energie, 0, 100);
    s.energie = clamp(s.energie + (70 - s.energie) * 0.15, 0, 100);
    if (!relache) {
      const cible = 73 * Math.pow(clamp(etu / besoin, 0, 1.25), 0.7) * (0.68 + 0.42 * s.energie / 100) * me.f + s.bonus - (s.moral < 25 ? 8 : 0);
      s.prep = clamp(s.prep + (cible - s.prep) * 0.4, 0, 100);
    }
    s.moral = clamp(s.moral + (sorties - 4) * 1.6 + sport * 0.8 - Math.max(0, charge - 50) * 0.7 - (s.argent < 0 ? 6 : 0) - (s.energie < 30 ? 5 : 0) + me.moral, 0, 100);
    s.moral = clamp(s.moral + (65 - s.moral) * 0.12, 0, 100);

    const paie = Math.round(travail * CE.SALAIRE_MIN * 0.87), aide = Math.round((num(p.parents) || 0) * 12 / 52);
    const fixes = Math.round(X.depensesSemaine(p, 0)), loisirs = Math.round(sorties * V.depenses.sortieParHeure);
    const frais = w === 1 ? (CE.FRAIS[p.niveau].scolarite + CE.FRAIS[p.niveau].materiel) / 2 : 0;
    s.argent = Math.round(s.argent + paie + aide - fixes - loisirs - frais);

    let ev = J.evaluations[w] || null;
    if (ev) { const n = noter(s); s.notes.push({ w, t: ev.t, n, poids: ev.poids }); ev = { t: ev.t, n, gros: !!ev.gros }; s.journal.unshift({ w, t: ev.t, d: `${n} %`, ton: n >= objectif(s) ? "bon" : n < 60 ? "mauvais" : "info" }); }
    s.usage[s.methode] = (s.usage[s.methode] || 0) + 1; s.suite++;

    const lignes = [];
    if (paie) lignes.push({ ico: "mallette", t: `Emploi (${fmt(travail, 0)} h)`, v: paie });
    if (aide) lignes.push({ ico: "amis", t: "Aide de tes proches ou de l'État", v: aide });
    if (fixes) lignes.push({ ico: "repas", t: p.logement === "famille" ? "Repas, transport et téléphone" : "Loyer, épicerie, transport et téléphone", v: -fixes });
    if (loisirs) lignes.push({ ico: "manette", t: "Sorties", v: -loisirs });
    if (frais) lignes.push({ ico: "diplome", t: "Frais de session et matériel", v: -frais });
    const alertes = [];
    if (sommeil < 6.5) alertes.push(`Semaine trop remplie : tu as dormi environ ${fmt(sommeil, 1)} h par nuit.`);
    if (s.energie < 30) alertes.push("Ton énergie est très basse. À zéro, c'est l'épuisement : la session s'arrête.");
    if (s.moral < 30) alertes.push("Ton moral est au plus bas. À zéro, tu abandonnes la session.");
    if (s.argent < 0) alertes.push(`Tu es dans le rouge : ta marge d'urgence s'arrête à ${fmt(MARGE, 0)} $.`);
    s.bilan = { avant, lignes, alertes, ev, sommeil, etu, travail, relache, methode: s.methode, me };
    s.hist.push({ w, energie: Math.round(s.energie), moral: Math.round(s.moral), prep: Math.round(s.prep), argent: s.argent });
    s.geste = null; s.phase = "bilan";
    if (s.energie <= 1) s.fin = "epuisement"; else if (s.moral <= 1) s.fin = "abandon"; else if (s.argent < MARGE) s.fin = "dettes"; else if (w >= V.semaines) s.fin = "terminee";
    return Object.assign({}, p, { etude: Math.round(etu), travail: Math.round(travail), sport: Math.round(sport), sorties: Math.round(sorties) });
  }
  function faireGeste(s, k) {
    const g = J.gestes[k]; if (s.geste || !g) return null;
    s.geste = k; if (g.e) appliquer(s, g.e);
    majHist(s);
    return g;
  }
  function majHist(s) { const h = s.hist[s.hist.length - 1]; if (h) Object.assign(h, { energie: Math.round(s.energie), moral: Math.round(s.moral), prep: Math.round(s.prep), argent: s.argent }); }
  function semaineSuivante(s) {
    if (s.fin) { s.phase = "fin"; return; }
    s.w++; s.sem = {}; s.res = null; s.surprise = null; s.bilan = null;
    s.evt = tirerDecision(s); s.phase = "decision";
  }
  function criteres(s) {
    const m = moyenne(s) ?? 0, fini = s.fin === "terminee";
    return [
      { t: "Réussir la session (60 % et plus)", ok: fini && m >= 60 },
      { t: `Atteindre ton objectif : ${objectif(s)} % de moyenne`, ok: fini && Math.round(m) >= objectif(s) },
      { t: "Garder l'équilibre : énergie et moral à 45 ou plus, sans dette", ok: fini && s.energie >= 45 && s.moral >= 45 && s.argent >= 0 },
    ];
  }
  const etoiles = (s) => { const c = criteres(s); return c[0].ok ? c.filter((x) => x.ok).length : 0; };
  function resultat(moy, niveau) {
    if (niveau === "cegep") return { t: "Cote R estimée", v: fmt(clamp(25 + 5 * (moy - 75) / 10, 15, 40), 1), d: "Pour un groupe de moyenne 75 % et d'écart type 10. Ta vraie cote dépend de la force de tes groupes." };
    const T = [[90, "A+", 4.3], [85, "A", 4.0], [80, "A-", 3.7], [77, "B+", 3.3], [73, "B", 3.0], [70, "B-", 2.7], [65, "C+", 2.3], [60, "C", 2.0], [57, "C-", 1.7], [54, "D+", 1.3], [50, "D", 1.0], [0, "E", 0]];
    const [, l, g] = T.find(([x]) => moy >= x);
    return { t: "Résultat", v: l, d: `${fmt(g, 1)} sur 4,3, selon un barème courant au Québec. Chaque université a le sien.` };
  }

  /* =============================== Affichage =============================== */
  const ICONES = { "humaines-sherbrooke": "boussole", "nature-montreal": "microscope", "soins-troisrivieres": "stetho", "info-quebec": "portable", "arts-montreal": "palette", "genie-quebec": "engrenage", "psycho-montreal": "cerveau", "parent-gatineau": "enfant", "baa-troisrivieres": "courbe", "info-saguenay": "montagne" };
  const GESTES_ICO = { repos: "lit", aide: "aide", amis: "amis", quart: "mallette", repas: "repas" };
  const icone = (sc) => ICO(ICONES[sc.code] || "profil");
  const dollars = (n) => `${n < 0 ? "−" : ""}${fmt(Math.abs(n), 0)} $`;
  const etoilesHtml = (n, cls = "") => `<span class="etoiles ${cls}" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => `<i class="${i < n ? "on" : ""}" style="--i:${i}">${ICO("bravo")}</i>`).join("")}</span>`;

  function monter(vue, ctx) {
    let s = store.get("vie:session", null);
    if (s && (s.v !== 2 || !V.profils[s.p.profil])) s = null;
    if (store.get("vie:sim", null)) store.del("vie:sim");      // parties de l'ancienne simulation
    let look = X.lireLook(), stop = () => {}, frappe = 0, volee = 0;
    let affiche = null;                      // valeurs montrées au tableau de bord, pour animer les écarts
    const anim = () => X.animOn();
    const sauver = () => store.set("vie:session", s);
    const $ = (q) => vue.querySelector(q);
    const arreter = () => { const f = stop; stop = () => {}; f(); clearInterval(frappe); };

    /* ---------- Choix du scénario ---------- */
    function accueil() {
      arreter();
      ctx.page.classList.remove("en-jeu");
      const rec = store.get("vie:records", {}), niv = store.get("vie:difficulte", "normal"), N = J.niveaux[niv], niveau = ctx.p.niveau;
      const liste = J.scenarios.filter((x) => x.niveau === niveau).concat(perso(niveau));
      const total = liste.reduce((a, x) => a + (rec[x.code]?.etoiles || 0), 0);
      const enCours = s && s.phase !== "fin" ? scenario(s.code) : null;
      const regle = (ico, c, t, d) => `<li style="--c:var(${c})">${ICO(ico)}<div><b>${t}</b><span>${d}</span></div></li>`;
      vue.innerHTML = `<div class="jeu">
        <section class="panel jeu-hero">
          <div class="jeu-hero-txt">
            <p class="jeu-lead">Mets-toi dans la peau d'une personne aux études au Québec. Chaque semaine, prends une décision… puis encaisse les surprises : cours annulé, grippe, prof généreux, ordinateur qui plante. Quinze semaines, et chaque partie est différente.</p>
            <ul class="jeu-regles">
              ${regle("eclair", "--m-energie", "Énergie", "À zéro, c'est l'épuisement : partie terminée.")}
              ${regle("coeur", "--m-moral", "Moral", "Tes amis et tes loisirs le font remonter.")}
              ${regle("livre", "--m-prep", "Préparation", "Elle décide de tes notes. Ta méthode d'étude compte !")}
              ${regle("argent", "--m-argent", "Argent", "Loyer, épicerie, sorties : évite le rouge.")}
            </ul>
          </div>
          <div class="jeu-hero-scene" id="hero-scene"></div>
        </section>
        ${enCours ? `<button type="button" class="panel reprise" data-a="reprendre"><span class="sc-ico">${icone(enCours)}</span><span><b>Reprendre : ${esc(enCours.titre)}</b><small>Semaine ${s.w} sur ${V.semaines} · niveau ${J.niveaux[s.niv].nom}</small></span><span class="btn">${ICO("jouer")} Continuer</span></button>` : ""}
        <div class="jeu-options">
          <section class="panel jeu-niveau"><h2 class="h3">Niveau de difficulté</h2>
            <div class="seg">${Object.entries(J.niveaux).map(([k, x]) => `<button type="button" data-niv="${k}" class="${k === niv ? "on" : ""}" aria-pressed="${k === niv}">${x.nom}</button>`).join("")}</div>
            <p class="small muted">${N.d}</p>
            <p class="jeu-total">${ICO("bravo")} <b>${total}</b> / ${liste.length * 3} étoiles <label class="anim-toggle"><input type="checkbox" data-anim ${anim() ? "checked" : ""}> Animations</label></p></section>
          <details class="panel jeu-perso"><summary><b>Ton personnage</b> <span class="small muted">peau, coiffure, cheveux et chandail</span></summary>${X.lookHtml(look)}</details>
        </div>
        <h2 class="jeu-titre">Choisis un scénario</h2>
        <p class="muted jeu-sous">${liste.length} situations inspirées de la vraie vie étudiante. Le climat de la session et les imprévus sont tirés au hasard à chaque partie.</p>
        <div class="sc-grille">${liste.map((x, i) => { const r = rec[x.code]; return `<article class="panel sc-carte" style="--i:${i}">
          <header><span class="sc-ico">${icone(x)}</span><div><h3>${esc(x.titre)}</h3><p>${esc(x.lieu)}</p></div>${r ? etoilesHtml(r.etoiles, "petites") : ""}</header>
          <p class="sc-accroche">${esc(x.accroche)}</p>
          ${r ? `<p class="sc-record">Record : <b>${r.moy} %</b> · ${r.parties} partie${r.parties > 1 ? "s" : ""}</p>` : ""}
          <footer><span class="sc-diff" title="Difficulté ${x.difficulte} sur 3">Difficulté ${[1, 2, 3].map((k) => `<i class="${k <= x.difficulte ? "on" : ""}"></i>`).join("")}</span><span class="sc-duree">${ICO("calendrier")} 15 semaines</span>
          <button type="button" class="btn" data-jouer="${x.code}">${ICO("jouer")} Jouer</button></footer>${x.perso ? `<button type="button" class="lien-btn" data-a="reglages">Modifier mes réglages</button>` : ""}</article>`; }).join("")}</div>
      </div>`;
      stop = VIESCENE.tableau($("#hero-scene"), { lieu: "rue", look, pnj: X.pnjDe({ niveau }, look), niveau, saison: "automne", meteo: "feuilles", humeur: "content", heure: 10, statique: !anim() });
    }

    /* ---------- Partie ---------- */
    function partie() {
      arreter();
      ctx.page.classList.add("en-jeu");
      const sc = scenario(s.code);
      affiche = null;
      vue.innerHTML = `<div class="jeu en-partie">
        <header class="jeu-tete"><button type="button" class="rond" data-a="quitter" aria-label="Retour aux scénarios" title="Retour aux scénarios">${ICO("retour")}</button><span class="sc-ico">${icone(sc)}</span>
          <div><h2>${esc(sc.titre)}</h2><p>${esc(sc.lieu)} · <b id="j-sem"></b></p></div>
          <button type="button" class="rond ${anim() ? "on" : ""}" data-a="anim" aria-pressed="${anim()}" aria-label="Animations" title="Animations">${ICO("film")}</button>
          <button type="button" class="rond" data-a="recommencer" aria-label="Recommencer ce scénario" title="Recommencer ce scénario">${ICO("refaire")}</button></header>
        <ol class="chemin" id="j-chemin" aria-label="Avancement de la session"></ol>
        <div class="mesures" id="j-mesures"></div>
        <div class="jeu-corps"><div id="j-carte" aria-live="polite"></div><aside class="jeu-cote" id="j-cote"></aside></div></div>`;
      if (!s.evt && s.phase === "decision") s.evt = tirerDecision(s);
      if (s.phase === "film") s.phase = "bilan";
      tout(true);
    }
    function tout(premier) { mesures(); chemin(); cote(); carte(premier); sauver(); }

    const NOM_MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    function chemin() {
      const d = X.dateDe(s.p, s.w, 0);
      $("#j-sem").textContent = `Semaine ${s.w}/${V.semaines} (${NOM_MOIS[d.getMonth()]})`;
      $("#j-chemin").innerHTML = Array.from({ length: V.semaines }, (_, i) => {
        const w = i + 1, ev = J.evaluations[w], note = s.notes.find((n) => n.w === w && n.poids);
        const t = w === V.relache ? "Relâche" : ev ? ev.t : `Semaine ${w}`;
        return `<li class="${w < s.w || (w === s.w && s.hist.length >= w) ? "fait" : ""} ${w === s.w ? "ici" : ""} ${ev ? "eval" : ""}" title="${esc(t)}${note ? ` : ${note.n} %` : ""}"><span>${note ? note.n : ev ? ICO("papier") : w === V.relache ? ICO("soleil") : w}</span></li>`;
      }).join("");
    }

    /* Tableau de bord : six cartes ; les chiffres défilent et les barres glissent depuis l'ancienne valeur. */
    function mesures() {
      const moy = moyenne(s), obj = objectif(s), me = methode(s.methode);
      const v = { energie: s.energie, moral: s.moral, prep: s.prep, argent: s.argent };
      const de = affiche || v;
      const ton = (x) => (x < 30 ? "ko" : x < 50 ? "mid" : "");
      const barre = (k, ico, t, sous) => `<div class="mesure ${ton(v[k])}" data-m="${k}" style="--c:var(--m-${k})"><span class="m-t">${ICO(ico)} ${t}</span><strong><b data-v="${k}">${Math.round(de[k])}</b><small> / 100</small></strong><div class="m-barre"><i style="width:${clamp(de[k], 0, 100)}%" data-w="${clamp(v[k], 0, 100)}"></i></div><span class="m-s">${sous}</span></div>`;
      const cible = clamp((obj - 30) / 0.62, 0, 100);
      $("#j-mesures").innerHTML = barre("energie", "eclair", "Énergie", s.energie < 30 ? "Danger d'épuisement" : s.energie < 50 ? "Fatigue" : "En forme")
        + barre("moral", "coeur", "Moral", s.moral < 30 ? "Au plus bas" : s.moral < 50 ? "Fragile" : "Solide")
        + barre("prep", "livre", "Préparation", `Vise environ ${Math.round(cible)}`)
        + `<div class="mesure ${v.argent < 0 ? "ko" : ""}" data-m="argent" style="--c:var(--m-argent)"><span class="m-t">${ICO("argent")} Argent</span><strong><b data-v="argent">${dollars(de.argent)}</b></strong><span class="m-s">Au départ : ${dollars(s.depart)}</span></div>
        <div class="mesure" data-m="moyenne" style="--c:var(--m-moy)"><span class="m-t">${ICO("diplome")} Moyenne</span><strong>${moy == null ? "—" : `<b>${Math.round(moy)}</b><small> %</small>`}</strong><span class="m-s">Objectif : ${obj} %</span></div>
        <div class="mesure" data-m="methode" style="--c:var(--m-meth)"><span class="m-t">${ICO("ampoule")} Méthode d'étude</span><strong class="m-txt">${esc(me.nom)}</strong><span class="m-s">${CE.METHODES_PREUVE[me.preuve].t}</span></div>`;
      const avant = de; affiche = v;
      const bouge = Object.keys(v).filter((k) => Math.round(avant[k]) !== Math.round(v[k]));
      if (!bouge.length) return;
      const fin = () => { vue.querySelectorAll("[data-w]").forEach((el) => (el.style.width = el.dataset.w + "%")); };
      if (!anim()) { fin(); bouge.forEach((k) => ecrire(k, v[k])); return; }
      const moi = ++volee, t0 = performance.now(), delai = 350;
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(fin, delai)));
      bouge.forEach((k) => {
        const el = $(`[data-m="${k}"]`), dd = Math.round(v[k]) - Math.round(avant[k]);
        el.classList.add("bouge", dd > 0 ? "hausse" : "baisse");
        el.insertAdjacentHTML("beforeend", `<em class="ecart">${dd > 0 ? "+" : "−"}${k === "argent" ? fmt(Math.abs(dd), 0) + " $" : Math.abs(dd)}</em>`);
      });
      const pas = (t) => {
        if (moi !== volee || !$("#j-mesures")) return;
        const k = clamp((t - t0 - delai) / 800, 0, 1), q = 1 - Math.pow(1 - k, 3);
        bouge.forEach((c) => ecrire(c, avant[c] + (v[c] - avant[c]) * q));
        if (k < 1) requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
    function ecrire(k, x) { const el = $(`[data-v="${k}"]`); if (el) el.textContent = k === "argent" ? dollars(Math.round(x)) : Math.round(x); }

    /* ---------- Colonne de droite : conseiller, courbes, journal ---------- */
    function conseils() {
      if (s.phase === "fin") return [["info", s.methode === "relecture" ? "Rejoue avec « Se tester » dès la première semaine et compare ta moyenne." : "Rejoue avec d'autres choix ou un niveau plus haut : le climat et les imprévus changent."]];
      const c = [], ev = prochaineEval(s.w + (s.phase === "bilan" || s.phase === "fin" ? 1 : 0)), obj = objectif(s), me = methode(s.methode), semDep = X.depensesSemaine(s.p, s.p.sorties) - s.p.travail * CE.SALAIRE_MIN * 0.87 - (num(s.p.parents) || 0) * 12 / 52;
      if (s.energie < 40) c.push(["mauvais", "Ton énergie est basse : choisis le repos, même si une évaluation approche."]);
      if (s.moral < 40) c.push(["mauvais", "Ton moral baisse. Vois des amis ou parles-en : les services psychosociaux sont gratuits."]);
      if (s.argent < 0) c.push(["mauvais", "Tu es dans le rouge. Un quart de plus ou une demande d'aide financière peut te sortir de là."]);
      else if (semDep > 0 && s.argent / semDep < V.semaines - s.w) c.push(["alerte", `À ce rythme, ton argent tiendra environ ${Math.floor(s.argent / semDep)} semaine${s.argent / semDep >= 2 ? "s" : ""}.`]);
      if (s.methode === "relecture") c.push(["alerte", "Relire donne peu de résultats. Essaie une autre méthode d'étude au prochain bilan."]);
      if (ev && ev - s.w <= 1) c.push([s.prep >= (obj - 30) / 0.62 ? "bon" : "alerte", `${J.evaluations[ev].t} ${ev === s.w ? "cette semaine" : "la semaine prochaine"} (${Math.round(J.evaluations[ev].poids * 100)} % de la session).`]);
      if (s.p.travail > 15) c.push(["info", "Plus de 15 h d'emploi par semaine : surveille ton énergie de près."]);
      if (!c.length) c.push(["bon", `Bon équilibre. Continue avec « ${me.nom} » et garde une marge pour les imprévus.`]);
      return c.slice(0, 3);
    }
    function cote() {
      const el = $("#j-cote"); if (!el) return;
      const icoTon = { bon: "crochet", mauvais: "alerte", alerte: "alerte", info: "ampoule", scenario: "drapeau" };
      el.innerHTML = `<section class="panel cote-c"><h3>${ICO("ampoule")} Conseiller</h3><ul class="conseils">${conseils().map(([t, x]) => `<li class="t-${t}">${ICO(icoTon[t])}<span>${esc(x)}</span></li>`).join("")}</ul></section>
        <section class="panel cote-c"><h3>${ICO("courbe")} Ta session en courbes</h3>${courbes()}</section>
        <section class="panel cote-c"><h3>${ICO("papier")} Journal de bord</h3>${s.journal.length ? `<ol class="bord">${s.journal.slice(0, 14).map((j) => `<li class="t-${j.ton}"><span class="b-w">S${j.w}</span><div><b>${esc(j.t)}</b><small>→ ${esc(j.d)}</small></div></li>`).join("")}</ol>` : `<p class="small muted">Tes décisions et les événements apparaîtront ici.</p>`}</section>`;
    }
    function courbes() {
      const h = [{ w: 0, energie: 72 + J.niveaux[s.niv].energie, moral: 70, prep: 58 }].concat(s.hist);
      const x = (w) => 8 + w * (264 / V.semaines), y = (v) => 104 - v * 0.96;
      const S = [["energie", "Énergie"], ["moral", "Moral"], ["prep", "Préparation"]];
      return `<svg class="j-courbes" viewBox="0 0 290 116" role="img" aria-label="Énergie, moral et préparation, semaine par semaine">
        ${[0, 50, 100].map((v) => `<line x1="8" x2="272" y1="${y(v)}" y2="${y(v)}" class="grille"/><text x="276" y="${y(v) + 3}" class="axe">${v}</text>`).join("")}
        ${S.map(([k]) => { const f = h[h.length - 1]; return `<g style="--c:var(--m-${k})"><polyline points="${h.map((q) => `${x(q.w).toFixed(1)},${y(q[k]).toFixed(1)}`).join(" ")}"/><circle cx="${x(f.w)}" cy="${y(f[k])}" r="3.5"/></g>`; }).join("")}</svg>
        <div class="legende">${S.map(([k, t]) => `<span><i style="background:var(--m-${k})"></i>${t} <b>${Math.round(h[h.length - 1][k])}</b></span>`).join("")}</div>`;
    }

    /* ---------- Carte de la phase ---------- */
    function puces(e) {
      const p = (v, m, u) => (v ? `<span class="puce ${v > 0 ? "plus" : "moins"}" data-vers="${m}">${v > 0 ? "+" : "−"}${fmt(Math.abs(v), 0)} ${u}</span>` : "");
      const n = (v, u) => (v ? `<span class="puce">${v > 0 ? "+" : "−"}${fmt(Math.abs(v), 0)} ${u}</span>` : "");
      return p(e.energie, "energie", "énergie") + p(e.moral, "moral", "moral") + p(e.prep, "prep", "préparation") + p(e.argent, "argent", "$") + n(e.travail, "h d'emploi") + n(e.travailFixe, "h d'emploi par semaine") + n(e.etude, "h d'étude") + n(e.sorties, "h de sorties") + n(e.sport, "h de sport") + n(e.temps, "h de ton temps") + n(e.sommeil, "h de sommeil par nuit")
        + (e.bonus ? `<span class="puce plus" data-vers="prep">Méthode renforcée</span>` : "") + (e.stageEte ? `<span class="puce plus">Atout pour un stage d'été</span>` : "");
    }
    /* Les puces s'envolent vers la carte du tableau de bord qu'elles changent. */
    function envoler(racine) {
      if (!anim()) return;
      racine.querySelectorAll(".puce[data-vers]").forEach((c, i) => {
        const but = $(`[data-m="${c.dataset.vers}"]`); if (!but || !c.animate) return;
        const a = c.getBoundingClientRect(), b = but.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        const g = c.cloneNode(true); g.className += " volante"; g.style.left = a.left + "px"; g.style.top = a.top + "px";
        vue.appendChild(g);
        const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
        g.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.4}px, ${dy * 0.5 - 50}px) scale(1.15)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.4)`, opacity: 0.2 }],
          { duration: 750, delay: i * 90, easing: "cubic-bezier(.4,0,.3,1)", fill: "both" });
        setTimeout(() => g.remove(), 900 + i * 90);
      });
    }

    const entete = (ico, t, titre) => `<p class="kicker">${ICO(ico)} ${t}</p><h2 class="c-titre">${esc(titre)}</h2>`;
    const lecon = (l) => (l ? `<div class="lecon">${ICO("ampoule")}<div><b>À retenir</b><p>${esc(l)}</p></div></div>` : "");
    const suivant = (t, a = "suite") => `<div class="c-actions"><button type="button" class="btn grand" data-a="${a}">${t} ${ICO("chevron")}</button></div>`;

    const PHASES = {
      intro() {
        const sc = scenario(s.code), c = climat(s);
        return { ton: "info", scene: { lieu: "rue", heure: 8 }, html: `${entete("drapeau", "Mise en contexte", sc.titre)}<p class="c-texte">${esc(sc.intro)}</p>
          <div class="encadres"><div class="encadre obj">${ICO("cible")}<div><b>Ton objectif</b><ul class="crit">${criteres(s).map((x) => `<li>${ICO("bravo")} ${esc(x.t)}</li>`).join("")}</ul></div></div>
          <div class="encadre t-${c.ton}">${ICO(c.k === "douce" ? "soleil" : "nuage")}<div><b>Climat : ${esc(c.t.toLowerCase())}</b><p>${esc(c.d)}</p></div></div></div>
          ${choixMethode("Avec quelle méthode vas-tu commencer à étudier ?")}${suivant("Commencer la session")}` };
      },
      decision() {
        const d = decisionDe(s);
        return { ton: "decision", scene: { lieu: d.lieu, pnj: d.pnj, lignes: d.lignes }, html: `${entete(d.scenario ? "drapeau" : "ampoule", d.scenario || SPECIAUX[d.id] || d.id.startsWith("prio:") ? "Décision de la semaine" : d.arc ? "Ton histoire continue" : "Imprévu de la semaine", d.titre)}
          <p class="c-texte">${esc(d.texte)}</p><p class="c-question">Que fais-tu ?</p>
          <div class="choix-liste">${d.choix.map((c, k) => `<button type="button" class="choix" data-choix="${k}" style="--i:${k}"><span class="lettre">${"ABCD"[k]}</span><span class="choix-t">${esc(c.t)}</span>${c.risque ? `<span class="risque">${ICO("de")} Risqué</span>` : ""}${ICO("chevron")}</button>`).join("")}</div>` };
      },
      resultat() {
        const r = s.res, bien = r.issue ? r.issue.bien : null;
        const pn = X.pnjDe(s.p, look)[r.pnj];
        const total = (r.eff.moral || 0) + (r.eff.energie || 0) + (r.eff.prep || 0) + (r.eff.argent || 0) / 25;
        const pose = bien === true || (bien == null && total >= 8) ? "joie" : null;
        return { ton: bien == null ? "decision" : bien ? "bon" : "mauvais", scene: { lieu: r.lieu, pnj: r.rep ? r.pnj : null, lignes: r.rep ? [r.rep] : [], pose, triste: bien === false || total <= -9, fx: pose ? ["⭐", "✨", "🎉"] : null },
          html: `${entete(bien == null ? "crochet" : "de", bien == null ? "Ta décision" : bien ? "Pari réussi" : "Pari raté", r.t)}
          ${r.m || r.issue || r.note || r.quiz != null ? `<p class="c-texte">${[r.m, r.issue && r.issue.m, r.note].filter(Boolean).map(esc).join(" ")}${r.quiz != null ? ` Résultat du quiz : <b>${r.quiz} %</b>.` : ""}</p>` : r.rep && pn && !pn.look ? `<p class="c-texte">${esc(r.rep)}</p>` : ""}
          <div class="puces">${puces(r.eff) || '<span class="puce">Aucun changement immédiat</span>'}</div>${lecon(r.l)}
          ${r.jeu ? suivant("Plonger dans le rush", "minijeu") : suivant("Continuer")}`, apres: envoler };
      },
      surprise() {
        const x = J.surprises.find((q) => q.id === s.surprise), bon = x.ton === "bon";
        return { ton: x.ton, scene: { lieu: x.lieu, pose: bon ? "joie" : null, triste: !bon, fx: [x.ico] }, html: `${entete(bon ? "bravo" : "alerte", bon ? "Bonne nouvelle !" : "Coup dur !", x.t)}<p class="c-texte">${esc(x.d)}</p><div class="puces">${puces(x.e)}</div>${lecon(x.l)}${suivant("Continuer")}`, apres: envoler };
      },
      bilan() {
        const b = s.bilan, me = methode(b.methode), rend = Math.round(b.me.f * 100), solde = b.lignes.reduce((a, x) => a + x.v, 0);
        const verdict = b.ev && (b.ev.n >= 85 ? "Excellent !" : b.ev.n >= objectif(s) ? "Objectif atteint" : b.ev.n >= 60 ? "Réussi, sous l'objectif" : "Échec");
        return { ton: b.ev && b.ev.n < 60 ? "mauvais" : "info", html: `${entete("papier", "Bilan de la semaine", b.relache ? "Relâche terminée" : `Semaine ${s.w} : c'est fait`)}
          ${b.ev ? `<div class="copie-note ${b.ev.n >= objectif(s) ? "ok" : b.ev.n >= 60 ? "mid" : "ko"}">${anneau(b.ev.n)}<div><b>${esc(b.ev.t)}</b><span>${verdict}</span></div></div>` : ""}
          <div class="bilan-g"><div><h3 class="h4">Ton budget</h3><table class="releve">${b.lignes.map((x) => `<tr><td>${ICO(x.ico)} ${esc(x.t)}</td><td class="${x.v > 0 ? "plus" : "moins"}">${x.v > 0 ? "+" : "−"}${fmt(Math.abs(x.v), 0)} $</td></tr>`).join("")}<tr class="solde"><td>Solde de la semaine</td><td class="${solde >= 0 ? "plus" : "moins"}">${solde >= 0 ? "+" : "−"}${fmt(Math.abs(solde), 0)} $</td></tr></table></div>
          <div><h3 class="h4">Ton étude</h3>${b.relache ? `<p class="small muted">Pas de cours cette semaine : ta préparation n'a pas changé d'elle-même.</p>` : `<div class="rendement ${rend >= 105 ? "ok" : rend < 92 ? "ko" : ""}"><b>${rend} %<small>efficacité</small></b><span><strong>${esc(me.nom)}</strong> ${esc(b.me.r)}</span></div>`}
            <p class="small muted">${fmt(b.etu, 0)} h d'étude · ${fmt(b.travail, 0)} h d'emploi · ${fmt(b.sommeil, 1)} h de sommeil par nuit</p></div></div>
          ${b.alertes.map((a) => `<p class="alerte">${ICO("alerte")} ${esc(a)}</p>`).join("")}
          ${s.fin ? "" : `<div class="gestes"><h3 class="h4">Un geste pour toi cette semaine</h3><div class="gestes-l">${Object.entries(J.gestes).map(([k, g]) => `<button type="button" class="geste ${s.geste === k ? "on" : ""}" data-geste="${k}" ${s.geste ? "disabled" : ""}>${ICO(GESTES_ICO[k])}<b>${g.t}</b><small>${g.d}</small></button>`).join("")}</div>${s.geste && J.gestes[s.geste].m ? `<p class="small geste-m">${esc(J.gestes[s.geste].m)}</p>` : ""}</div>
          ${choixMethode("Ta méthode d'étude pour la semaine prochaine")}`}
          ${s.fin ? suivant("Voir le bilan de la session") : suivant(`Semaine ${s.w + 1}`)}` };
      },
      fin: finHtml,
    };
    const anneau = (n) => `<svg class="anneau" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="33"/><circle cx="40" cy="40" r="33" pathLength="100" class="arc" style="--n:${n}"/><text x="40" y="47" text-anchor="middle">${n}</text></svg>`;

    function choixMethode(titre) {
      const w = s.phase === "intro" ? 1 : s.w + 1, aide = s.niv === "decouverte", relache = w === V.relache;
      const m = methode(s.methode);
      return `<div class="meth-choix"><h3 class="h4">${titre}</h3>${relache ? `<p class="small muted">La semaine prochaine est la relâche : ta méthode comptera à ton retour.</p>` : ""}
        <div class="meth-l">${M.map((x) => { const bonne = aide && !relache && effetMethode(s, w, x.id).f >= 1.09; return `<button type="button" class="meth ${x.id === s.methode ? "on" : ""}" data-meth="${x.id}" aria-pressed="${x.id === s.methode}" title="${esc(x.accroche)}">${DESSIN(x.id)}<b>${esc(x.nom)}</b>${bonne ? `<span class="conseillee">Conseillée</span>` : ""}</button>`; }).join("")}</div>
        <div class="meth-d"><p><b>${esc(m.nom)}</b> <span class="badge ${CE.METHODES_PREUVE[m.preuve].c}">${CE.METHODES_PREUVE[m.preuve].t}</span> ${esc(m.accroche)}</p><p class="small"><b>Comment :</b> ${esc(m.etapes[0])} ${esc(m.etapes[1])}</p><p class="small muted"><b>Quand :</b> ${esc(m.quand)}</p></div></div>`;
    }

    function finHtml() {
      const moy = Math.round(moyenne(s) ?? 0), n = etoiles(s), sc = scenario(s.code), r = resultat(moy, s.p.niveau);
      const F = { epuisement: ["alerte", "mauvais", "L'épuisement", "Ton corps a dit stop. Tu dois arrêter la session pour te reposer. Ce n'est pas un échec personnel : c'est un signal, et il existe de l'aide."],
        abandon: ["alerte", "mauvais", "Le cœur n'y est plus", "Ton moral est tombé à zéro et tu quittes la session. Parler tôt à quelqu'un peut tout changer."],
        dettes: ["alerte", "mauvais", "À court d'argent", "Ta marge d'urgence est épuisée : tu dois arrêter pour travailler. L'aide financière aux études existe justement pour éviter ça."] };
      const T = n === 3 ? ["bravo", "bon", "Une session exemplaire !", "Tu as atteint ton objectif sans y laisser ta santé ni ton budget. Chapeau !"] : n === 2 ? ["diplome", "bon", "Session réussie !", "Belle moyenne ou bel équilibre : il ne manque qu'un morceau pour la session parfaite."] : n === 1 ? ["diplome", "decision", "Session réussie, de justesse", "Tu passes, mais ça a tiré. Une meilleure méthode ou plus de repos ferait une grande différence."] : ["alerte", "mauvais", "Une session à reprendre", "La moyenne n'y est pas cette fois. Beaucoup d'étudiants reprennent un cours et finissent très bien."];
      const [ico, ton, titre, d] = F[s.fin] || T;
      const titres = Object.fromEntries(H.etapes.filter((e) => e.titre).map((e) => [e.arc, e.titre]));
      const fins = Object.entries(s.fins), rel = Object.entries(s.rel).filter(([k]) => H.pnj[k] && H.pnj[k].look);
      const meilleures = Object.entries(s.usage).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const kpi = (i, t, v, x) => `<div class="kpi">${ICO(i)}<span>${t}</span><strong>${v}</strong><small>${x}</small></div>`;
      return { ton, scene: { lieu: "rue", pose: n >= 2 ? "joie" : n ? "salue" : "debout", triste: !n, heure: 15, fx: n >= 2 ? ["🎓", "⭐", "🎉"] : null }, html: `<div class="fin-tete">${etoilesHtml(n, "grandes")}<p class="kicker">${ICO(ico)} Fin de la session · niveau ${J.niveaux[s.niv].nom}</p><h2 class="c-titre">${titre}</h2><p class="c-texte">${d}</p>${s.record ? `<span class="record">${ICO("bravo")} Nouveau record !</span>` : ""}</div>
        <ul class="crit fin-crit">${criteres(s).map((x) => `<li class="${x.ok ? "ok" : ""}">${ICO(x.ok ? "crochet" : "croix")} ${esc(x.t)}</li>`).join("")}</ul>
        <div class="kpis">${s.notes.some((x) => x.poids) ? kpi("diplome", "Moyenne", moy + " %", s.notes.filter((x) => x.poids).map((x) => x.n).join(" · ")) + (s.fin === "terminee" ? kpi("courbe", r.t, r.v, esc(r.d)) : "") : ""}${kpi("argent", "Argent", dollars(s.argent), `Au départ : ${dollars(s.depart)}`)}${kpi("eclair", "Énergie et moral", `${Math.round(s.energie)} · ${Math.round(s.moral)}`, "sur 100")}</div>
        ${s.stageEte ? `<p class="encadre t-bon">${ICO("bravo")} <span>Tu as aussi décroché un atout pour un stage d'été.</span></p>` : ""}
        <h3 class="h4">Ta boîte à outils</h3><div class="outils-util">${meilleures.map(([k, x]) => `<a href="#/vie?vue=methodes&m=${k}" class="outil-u">${DESSIN(k)}<b>${esc(methode(k).nom)}</b><small>${x} semaine${x > 1 ? "s" : ""}</small></a>`).join("")}</div>
        ${fins.length || rel.length ? `<h3 class="h4">Tes histoires</h3>${fins.length ? `<ul class="fins">${fins.map(([a, t]) => `<li><b>${esc(titres[a] || a)}</b> ${esc(t)}</li>`).join("")}</ul>` : ""}${rel.length ? `<div class="relations">${rel.map(([k, v]) => `<div class="relation"><span>${esc(X.pnjDe(s.p, look)[k].nom)} <small class="muted">${esc(H.pnj[k].role)}</small></span><div class="barre"><i class="${v < 35 ? "ko" : v < 60 ? "mid" : "ok"}" style="width:${v}%"></i></div><b>${Math.round(v)}</b></div>`).join("")}</div>` : ""}` : ""}
        <h3 class="h4">Ce que tu as appris</h3><ul class="appris">${s.lecons.slice(0, 8).map((l) => `<li>${ICO("ampoule")}<span>${esc(l)}</span></li>`).join("")}</ul>${s.lecons.length > 8 ? `<details><summary>Voir les ${s.lecons.length - 8} autres</summary><ul class="appris">${s.lecons.slice(8).map((l) => `<li>${ICO("ampoule")}<span>${esc(l)}</span></li>`).join("")}</ul></details>` : ""}
        <h3 class="h4">Pour aller plus loin</h3><p class="plus-loin"><a href="#/vie?vue=methodes">Méthodes d'étude</a><a href="#/budget">Mon budget</a><a href="#/recherche?type=aide">Bourses et aides</a><a href="${s.p.niveau === "uni" ? "#/cegep/classement" : "#/cegep/cote-r"}">${s.p.niveau === "uni" ? "Comparer les universités" : "Calculer ma cote R"}</a></p>
        <div class="c-actions"><button type="button" class="btn grand" data-a="recommencer">${ICO("refaire")} Rejouer</button><button type="button" class="btn ghost grand" data-a="quitter">Autre scénario</button></div>`,
        apres: () => { if (n >= 2) X.confettis(vue); } };
    }

    /* Affiche la carte de la phase : l'ancienne sort, la nouvelle entre, puis la scène s'anime. */
    function carte(premier, sansScene) {
      const zone = $("#j-carte"); if (!zone) return;
      arreter();
      const ph = PHASES[s.phase]();
      const poser = () => {
        zone.innerHTML = `<article class="panel phase ton-${ph.ton} ph-${s.phase} ${sansScene ? "" : "entre"}">${ph.scene ? `<div class="theatre" id="theatre"></div>` : ""}<div class="phase-c">${ph.html}</div></article>`;
        if (ph.scene) theatre(ph.scene);
        if (sansScene) return;
        if (!premier) voir(zone);
        if (ph.apres) (anim() ? setTimeout(() => zone.isConnected && ph.apres(zone), 250) : ph.apres(zone));
      };
      const vieille = zone.firstElementChild;
      if (vieille && anim() && !sansScene && vieille.animate) {
        const a = vieille.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(-24px)" }], { duration: 160, easing: "ease-in", fill: "forwards" });
        let fait = false; const go = () => { if (!fait) { fait = true; if (zone.isConnected) poser(); } };
        a.onfinish = go; setTimeout(go, 260);
      } else poser();
    }
    /* Fait tenir la carte à l'écran : montre son bas (les choix) si possible, sans jamais cacher son haut. */
    function voir(el) {
      const r = el.getBoundingClientRect(), mes = $("#j-mesures").getBoundingClientRect();
      const dy = r.height + (r.top - mes.top) < innerHeight - 110 ? mes.top - 90 : Math.max(0, r.bottom + 16 - innerHeight) > 0 || r.top < 80 ? Math.min(r.top - 90, Math.max(r.bottom + 16 - innerHeight, mes.top - 90)) : 0;
      if (Math.abs(dy) > 8) scrollBy({ top: dy, behavior: anim() ? "smooth" : "auto" });
    }

    function theatre(o) {
      const el = $("#theatre"), d = X.dateDe(s.p, s.w, 0), sa = X.saison(d), pnj = X.pnjDe(s.p, look), pn = o.pnj && pnj[o.pnj];
      const humeur = o.triste ? "triste" : o.pose === "joie" ? "content" : s.moral < 35 ? "triste" : s.moral < 55 || s.energie < 30 ? "neutre" : "content";
      const stopT = VIESCENE.tableau(el, { lieu: o.lieu, look, pnj, profil: s.p.profil, niveau: s.p.niveau, saison: sa, meteo: X.meteo(s.w, sa), humeur, pose: o.pose, heure: o.heure || (o.lieu === "chambre" ? 20 : 14), fx: o.fx, act: "", statique: !anim() });
      stop = stopT;
      const lignes = (o.lignes || []).join(" ");
      if (!pn || (!pn.look && !lignes)) return;
      el.insertAdjacentHTML("beforeend", `<div class="th-dial ${pn.look ? "" : "seul"}">${pn.look ? `<div class="th-perso"><svg viewBox="-42 -152 84 116"><g>${VIEART.perso(pn.look, pn.o)}</g></svg></div>` : ""}
        ${lignes ? `<div class="th-bulle"><b>${esc(pn.look ? pn.nom : "Pendant ce temps…")}</b>${pn.look ? ` <small>${esc(pn.role)}</small>` : ""}<p></p></div>` : `<div class="th-nom"><b>${esc(pn.nom)}</b> <small>${esc(pn.role)}</small></div>`}</div>`);
      const g = el.querySelector(".th-perso g"), texte = el.querySelector(".th-bulle p"), r = g && VIEART.lier(g);
      if (!anim()) { if (r) VIEART.poser(r, "debout", 1, "content"); if (texte) texte.textContent = lignes; return; }
      let n = 0, raf = 0, arrete = false; const t0 = performance.now();
      const boucle = (t) => {
        if (arrete || !el.isConnected) return;
        const q = (t - t0) / 1000;
        if (texte && n < lignes.length) { n = Math.min(lignes.length, Math.floor(Math.max(0, q - 0.4) * 55)); texte.textContent = lignes.slice(0, n); }
        if (r) VIEART.poser(r, "debout", q, texte && n < lignes.length ? "parle" : "content");
        raf = requestAnimationFrame(boucle);
      };
      raf = requestAnimationFrame(boucle);
      el.onclick = () => { n = lignes.length; if (texte) texte.textContent = lignes; };
      stop = () => { arrete = true; cancelAnimationFrame(raf); stopT(); };
    }

    /* ---------- Enchaînement ---------- */
    function vivre() {
      const w = s.w, pSem = clore(s), b = s.bilan;
      sauver();
      if (!anim()) { tout(); return; }
      s.phase = "film";                      // la colonne de droite attend le bilan, pour ne pas révéler la note
      arreter();
      const d = X.dateDe(s.p, w, 0), sa = X.saison(d), blocs = X.blocsDe(pSem, w), zone = $("#j-carte");
      zone.innerHTML = `<article class="panel phase ton-info entre"><div class="phase-c film-t"><p class="kicker">${ICO("film")} La semaine en accéléré</p></div><div id="film">${VIESCENE.html({ niveau: s.p.niveau, saison: sa, meteo: X.meteo(w, sa), hud: `Semaine ${w}`, blocs })}</div></article>`;
      voir(zone);
      let fini = false;
      stop = VIESCENE.jouer($("#film"), {
        resume: true, look, niveau: s.p.niveau, profil: s.p.profil, w, date: (j) => X.dateDe(s.p, w, j), blocs, pnj: X.pnjDe(s.p, look),
        humeur: s.moral < 35 ? "triste" : s.moral < 55 || s.energie < 30 ? "neutre" : "content", vitesse: store.get("vie:vitesse", 2), vitesseChoisie: (v) => store.set("vie:vitesse", v),
        examen: !!b.ev, revision: !!(b.ev && b.ev.gros), diner: false, examenTitre: b.ev ? `Révision : ${b.ev.t.toLowerCase()}` : "",
        epreuve: () => b.ev && { t: b.ev.t, n: b.ev.n },
        appliquerJeu: (type, res) => miniJeu(type, res),
        onFin: () => { if (fini) return; fini = true; stop = () => {}; if (s.phase !== "film") return; s.phase = "bilan"; if (vue.isConnected && $("#j-carte")) tout(); },
      });
    }
    function miniJeu(type, res) {
      if (type === "revision") {
        const n = Number(res) || 0, b = s.bilan.ev, note = s.notes[s.notes.length - 1];
        b.n = note.n = Math.min(100, note.n + n);
        const j = s.journal.find((x) => x.w === s.w && x.t === b.t); if (j) j.d = `${b.n} %`;
        return `+${n} à ta note`;
      }
      if (type === "rush") {
        const n = Math.min(40, Number(res) || 0);
        appliquer(s, { argent: n * 3, moral: Math.min(6, Math.round(n * 0.4)) }); lier(s, { patron: n >= 10 ? 6 : n >= 6 ? 3 : -2 });
        s.journal.unshift({ w: s.w, t: "Le grand rush", d: `${n} clients servis, ${n * 3} $ de pourboires`, ton: "bon" });
      }
      if (type === "diner" && res) appliquer(s, { energie: res.energie, moral: res.moral, argent: -res.prix });
      return "";
    }
    /* Mini-jeu lancé depuis une carte (rush au travail, dîner). */
    function lancerMini(type, apres) {
      const c = $("#j-carte .phase"); arreter();
      c.insertAdjacentHTML("beforeend", `<div class="mini-hote"><div class="sc-couche on" id="mini"></div></div>`);
      const hote = c.querySelector(".mini-hote");
      // La carte peut dépasser l'écran : le mini-jeu s'ouvre à la hauteur que l'on regarde.
      const mini = $("#mini"), R = hote.getBoundingClientRect(), H = Math.min(innerWidth > 760 ? 440 : 610, R.height);
      const tete = innerWidth > 760 ? 90 : 130, vise = Math.max(tete, (innerHeight + tete - H) / 2) - R.top;
      mini.style.cssText = `top:${Math.round(Math.max(0, Math.min(R.height - H, vise)))}px;bottom:auto;height:${Math.round(H)}px`;
      const dy = mini.getBoundingClientRect().top - tete;
      if (dy < 0 || dy + tete + H > innerHeight) scrollBy({ top: dy, behavior: anim() ? "smooth" : "auto" });
      VIEJEUX[type](mini, (res) => { hote.remove(); if (res != null) miniJeu(type, res); apres(res); });
    }
    function apresResultat() {
      if (s.phase === "resultat" && tirerSurprise(s)) { tout(); return; }
      vivre();
    }
    function terminer() {
      s.phase = "fin";
      if (!s.compte) {
        s.compte = true;
        const rec = store.get("vie:records", {}), a = rec[s.code] || { etoiles: 0, moy: 0, parties: 0 }, n = etoiles(s), moy = s.fin === "terminee" ? Math.round(moyenne(s) ?? 0) : 0;
        s.record = n > a.etoiles || (n === a.etoiles && n > 0 && moy > a.moy);
        rec[s.code] = { etoiles: Math.max(a.etoiles, n), moy: Math.max(a.moy, moy), parties: a.parties + 1 };
        store.set("vie:records", rec);
      }
    }
    function suite() {
      if (s.phase === "intro") { s.evt = tirerDecision(s); s.phase = "decision"; }
      else if (s.phase === "resultat" || s.phase === "surprise") { apresResultat(); return; }
      else if (s.phase === "bilan") { if (s.fin) terminer(); else semaineSuivante(s); }
      tout();
    }

    const clic = (e) => {
      const q = (a) => e.target.closest(`[${a}]`);
      let b;
      if ((b = q("data-look"))) {
        const [cle, v] = b.dataset.look.split(":");
        look[cle] = cle === "coiffure" ? v : Number(v); store.set("vie:look", look);
        const boite = b.closest(".look"); boite.outerHTML = X.lookHtml(look);
        stop(); stop = VIESCENE.tableau($("#hero-scene"), { lieu: "rue", look, pnj: X.pnjDe(ctx.p, look), niveau: ctx.p.niveau, saison: "automne", meteo: "feuilles", humeur: "content", pose: null, heure: 10, statique: !anim() });
      } else if ((b = q("data-niv"))) { store.set("vie:difficulte", b.dataset.niv); accueil(); }
      else if ((b = q("data-jouer"))) { s = nouvelle(b.dataset.jouer, store.get("vie:difficulte", "normal")); partie(); haut(); }
      else if ((b = q("data-choix"))) {
        if (s.phase !== "decision") return;
        choisir(s, Number(b.dataset.choix));
        b.classList.add("pris"); vue.querySelectorAll(".choix").forEach((x) => (x.disabled = true));
        if (anim()) setTimeout(() => vue.isConnected && tout(), 320); else tout();
      } else if ((b = q("data-geste"))) {
        const k = b.dataset.geste; if (s.geste || s.phase !== "bilan") return;
        faireGeste(s, k);
        if (J.gestes[k].jeu) lancerMini(J.gestes[k].jeu, () => { majHist(s); sauver(); mesures(); cote(); carte(false, true); });
        else { sauver(); mesures(); cote(); carte(false, true); }
      } else if ((b = q("data-meth"))) {
        if (s.methode !== b.dataset.meth) { s.methode = b.dataset.meth; s.suite = 0; }
        sauver(); mesures(); cote();
        const h = b.closest(".meth-choix"), y = h.querySelector(".meth-l").scrollLeft;
        h.outerHTML = choixMethode(h.querySelector("h3").textContent); $(".meth-l").scrollLeft = y;
      } else if ((b = q("data-a"))) {
        const a = b.dataset.a;
        if (a === "suite") { b.disabled = true; suite(); }
        else if (a === "minijeu") lancerMini("rush", () => { s.res.jeu = null; sauver(); mesures(); apresResultat(); });
        else if (a === "reprendre") { partie(); haut(); }
        else if (a === "recommencer") { s = nouvelle(s.code, s.niv); partie(); haut(); }
        else if (a === "quitter") { accueil(); haut(); }
        else if (a === "reglages") ctx.aller("horaire");
        else if (a === "anim") { store.set("vie:anim", !anim()); vue.classList.toggle("jeu-anim", anim()); if (s.phase === "film") s.phase = "bilan"; partie(); }
      }
    };
    const haut = () => scrollTo({ top: 0, behavior: "auto" });
    vue.onclick = clic;
    vue.onchange = (e) => { if (e.target.matches("[data-anim]")) { store.set("vie:anim", e.target.checked); vue.classList.toggle("jeu-anim", anim()); accueil(); } };

    if (s && s.phase !== "fin" && s.p.niveau === ctx.p.niveau) partie(); else accueil();
    return () => { if (s && s.phase === "film") { s.phase = "bilan"; sauver(); } arreter(); vue.onclick = vue.onchange = null; };
  }

  window.SESSION = { monter, _moteur: { nouvelle, tirerDecision, decisionDe, choisir, tirerSurprise, clore, faireGeste, semaineSuivante, effetMethode, moyenne, etoiles, objectif, criteres } };
})();
