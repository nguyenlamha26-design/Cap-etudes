/* Mini-jeux de la simulation : révision express (quiz), rush au travail et dîner avec un budget. */
(function () {
  const H = () => CE.HISTOIRES;
  const melanger = (t) => t.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const esc = (s) => UI.esc(s);

  function cadre(el, titre, sousTitre, corps) {
    el.innerHTML = `<div class="mj"><div class="mj-tete"><b>${titre}</b><span>${sousTitre}</span><button type="button" class="mj-passer" data-mj="passer">Passer ⏭</button></div><div class="mj-corps">${corps}</div></div>`;
    el.classList.add("on");
    return el.querySelector(".mj-corps");
  }
  function fin(el, html, onFin, resultat) {
    el.querySelector(".mj-corps").innerHTML = `<div class="mj-fin">${html}<button type="button" class="btn" data-mj="ok">Continuer ▶</button></div>`;
    el.querySelector('[data-mj="ok"]').onclick = (e) => { e.stopPropagation(); onFin(resultat); };
  }
  function boutonPasser(el, onFin, arreter) {
    el.querySelector('[data-mj="passer"]').onclick = (e) => { e.stopPropagation(); arreter && arreter(); onFin(null); };
  }

  /* 5 questions, 10 secondes chacune. Résultat : nombre de bonnes réponses. */
  function revision(el, onFin, titre = "Révision express") {
    const qs = melanger(H().questions).slice(0, 5);
    let i = 0, score = 0, timer = null, t0 = 0, raf = 0, fini = false;
    const corps = cadre(el, `📚 ${titre}`, "Réponds vite : chaque bonne réponse ajoute un point à ta note !", "");
    const arreter = () => { fini = true; clearTimeout(timer); cancelAnimationFrame(raf); };
    boutonPasser(el, onFin, arreter);
    function question() {
      if (i >= qs.length) {
        arreter();
        const msg = score >= 4 ? "Excellente révision !" : score >= 2 ? "Pas mal, continue comme ça." : "Ouch… il reste du travail.";
        fin(el, `<div class="mj-gros">${score} / ${qs.length}</div><p>${msg}</p><p class="small">+${score} point${score > 1 ? "s" : ""} à ta prochaine évaluation.</p>`, onFin, score);
        return;
      }
      const q = qs[i];
      const ordre = melanger(q.r.map((r, k) => k));
      corps.innerHTML = `<div class="mj-prog">Question ${i + 1} sur ${qs.length} · Score ${score}</div>
        <div class="mj-chrono"><i></i></div>
        <p class="mj-q">${esc(q.q)}</p>
        <div class="mj-rep">${ordre.map((k) => `<button type="button" data-k="${k}">${esc(q.r[k])}</button>`).join("")}</div>`;
      const barre = corps.querySelector(".mj-chrono i");
      t0 = performance.now();
      const tic = (t) => {
        if (fini) return;
        const k = Math.max(0, 1 - (t - t0) / 10000);
        barre.style.width = k * 100 + "%";
        if (k <= 0) { repondre(-1); return; }
        raf = requestAnimationFrame(tic);
      };
      raf = requestAnimationFrame(tic);
      corps.querySelectorAll("[data-k]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); repondre(Number(b.dataset.k)); }));
    }
    function repondre(k) {
      cancelAnimationFrame(raf);
      const q = qs[i];
      if (k === q.b) score++;
      corps.querySelectorAll("[data-k]").forEach((b) => {
        b.disabled = true;
        if (Number(b.dataset.k) === q.b) b.classList.add("bon");
        else if (Number(b.dataset.k) === k) b.classList.add("mauvais");
      });
      timer = setTimeout(() => { i++; question(); }, 900);
    }
    question();
  }

  /* 20 secondes pour servir le plus de clients possible. Résultat : clients servis. */
  function rush(el, onFin) {
    const items = H().commandes, visages = ["🧑", "👩", "👴", "🧒", "👨‍🦰", "👩‍🦱", "🧔", "👵"];
    const DUREE = 20000;
    let servis = 0, erreurs = 0, fini = false, raf = 0, t0 = 0, file = [];
    const corps = cadre(el, "🏪 Rush au travail", "Clique sur ce que le premier client de la file commande !", "");
    const arreter = () => { fini = true; cancelAnimationFrame(raf); };
    boutonPasser(el, onFin, arreter);
    const client = () => ({ v: visages[Math.floor(Math.random() * visages.length)], c: items[Math.floor(Math.random() * items.length)] });
    file = [client(), client(), client()];
    corps.innerHTML = `<div class="mj-prog"><span id="mj-servis">Servis : 0</span><span id="mj-temps">20 s</span></div>
      <div class="mj-chrono"><i></i></div>
      <div class="rush-file" id="rush-file"></div>
      <div class="rush-items">${items.map((it) => `<button type="button" data-it="${it}">${it}</button>`).join("")}</div>`;
    const dessiner = () => {
      corps.querySelector("#rush-file").innerHTML = file.map((c, i) => `<div class="rush-client ${i === 0 ? "premier" : ""}"><span class="rush-bulle">${c.c}</span><span class="rush-visage">${c.v}</span></div>`).join("");
    };
    dessiner();
    corps.querySelectorAll("[data-it]").forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      if (fini) return;
      if (b.dataset.it === file[0].c) {
        servis++;
        file.shift(); file.push(client());
        b.classList.add("bon"); setTimeout(() => b.classList.remove("bon"), 200);
      } else {
        erreurs++;
        const f = corps.querySelector(".rush-client.premier");
        if (f) { f.classList.remove("secoue"); void f.offsetWidth; f.classList.add("secoue"); }
      }
      corps.querySelector("#mj-servis").textContent = `Servis : ${servis}`;
      dessiner();
    }));
    const barre = corps.querySelector(".mj-chrono i");
    t0 = performance.now();
    const tic = (t) => {
      if (fini) return;
      const reste = Math.max(0, DUREE - (t - t0));
      barre.style.width = (reste / DUREE) * 100 + "%";
      corps.querySelector("#mj-temps").textContent = `${Math.ceil(reste / 1000)} s`;
      if (reste <= 0) {
        arreter();
        const pourboires = servis * 3;
        fin(el, `<div class="mj-gros">${servis} clients servis</div><p>${erreurs ? `${erreurs} erreur${erreurs > 1 ? "s" : ""} de commande. ` : "Aucune erreur ! "}Pourboires : <b>${pourboires} $</b></p>`, onFin, servis);
        return;
      }
      raf = requestAnimationFrame(tic);
    };
    raf = requestAnimationFrame(tic);
  }

  /* Choisir son dîner avec 12 $. Résultat : { energie, moral, prix, noms }. */
  function diner(el, onFin) {
    const menu = H().menu, BUDGET = 12;
    const choisis = new Set();
    const corps = cadre(el, "🍽️ Dîner sur le campus", `Compose ton dîner avec ${BUDGET} $ (3 items maximum).`, "");
    boutonPasser(el, onFin);
    const total = () => [...choisis].reduce((a, i) => a + menu[i].prix, 0);
    function dessiner() {
      const t = total();
      corps.innerHTML = `<div class="diner-menu">${menu.map((m, i) => `<button type="button" class="diner-item ${choisis.has(i) ? "on" : ""}" data-i="${i}"><span>${m.ico}</span><b>${esc(m.n)}</b><small>${m.prix ? `${m.prix} $` : "Gratuit"}</small></button>`).join("")}</div>
        <div class="diner-total ${t > BUDGET ? "trop" : ""}">Total : <b>${t} $</b> sur ${BUDGET} $</div>
        <button type="button" class="btn" data-mj="manger" ${!choisis.size || t > BUDGET ? "disabled" : ""}>Manger 😋</button>`;
      corps.querySelectorAll("[data-i]").forEach((b) => (b.onclick = (e) => {
        e.stopPropagation();
        const i = Number(b.dataset.i);
        if (choisis.has(i)) choisis.delete(i); else if (choisis.size < 3) choisis.add(i);
        dessiner();
      }));
      corps.querySelector('[data-mj="manger"]').onclick = (e) => {
        e.stopPropagation();
        const items = [...choisis].map((i) => menu[i]);
        const r = { energie: items.reduce((a, m) => a + m.energie, 0), moral: items.reduce((a, m) => a + m.moral, 0), prix: total(), noms: items.map((m) => m.n) };
        const conseil = items.some((m) => m.note) ? "La boisson énergisante donne un regain… suivi d'une grosse fatigue." : r.energie >= 8 ? "Repas équilibré : tu as de l'énergie pour l'après-midi !" : r.prix === 0 ? "Économique ! Apporter son lunch, c'est des centaines de dollars épargnés par session." : "Ça dépanne, mais tu risques d'avoir faim à 15 h.";
        fin(el, `<div class="mj-gros">${items.map((m) => m.ico).join(" ")}</div><p>${conseil}</p><p class="small">Énergie ${r.energie >= 0 ? "+" : ""}${r.energie} · Moral +${r.moral} · −${r.prix} $</p>`, onFin, r);
      };
    }
    dessiner();
  }

  window.VIEJEUX = { revision, rush, diner };
})();
