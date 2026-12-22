/* Simulation-jeu d'une session : scénarios, surprises, leçons et réglages.
 *
 * Scénario : p = situation de départ (mêmes réglages que l'horaire type), objectif = moyenne visée,
 * etapes = décisions propres au scénario { w: semaine, t: titre, d: texte, pnj, lieu, choix }.
 * Choix : t = libellé, e = effets (voir data-vie.js), m = ce qui se passe, l = leçon à retenir,
 * risque = { p, ok: { e, m }, ko: { e, m } } quand le résultat est incertain. */
CE.JEU = {
  niveaux: {
    decouverte: { nom: "Découverte", argent: 1.4, energie: 8, surprise: 0.3, objectif: -5, besoin: 0.92, d: "Plus d'économies et d'énergie au départ, moins de surprises, objectif plus bas. Idéal pour apprendre." },
    normal: { nom: "Normal", argent: 1, energie: 0, surprise: 0.45, objectif: 0, besoin: 1, d: "La situation du scénario telle quelle." },
    expert: { nom: "Expert", argent: 0.85, energie: -6, surprise: 0.65, objectif: 3, besoin: 1.08, d: "Moins d'économies, cours plus exigeants, surprises fréquentes et objectif relevé de 3 points." },
  },
  climats: [
    { k: "douce", ico: "🌤️", ton: "bon", t: "Session clémente", d: "Profs disponibles et échéances bien réparties : ton étude rapporte un peu plus.", besoin: 0.95 },
    { k: "normale", ico: "⛅", ton: "neutre", t: "Session ordinaire", d: "Ni cadeau ni piège : tout dépendra de tes choix.", besoin: 1 },
    { k: "chargee", ico: "🌧️", ton: "mauvais", t: "Session chargée", d: "Plusieurs travaux tombent en même temps : il faudra étudier un peu plus pour le même résultat.", besoin: 1.07 },
  ],
  /* Évaluations de la session : semaine → titre et poids dans la moyenne. */
  evaluations: { 4: { t: "Premier quiz", poids: 0.1 }, 7: { t: "Examens de mi-session", poids: 0.3, gros: true }, 11: { t: "Travail de session", poids: 0.2 }, 15: { t: "Examens finaux", poids: 0.4, gros: true } },

  gestes: {
    repos: { ico: "🛌", t: "Soirée de repos", d: "+10 énergie, +2 moral", e: { energie: 10, moral: 2 }, m: "Téléphone fermé, au lit à 22 h : tu te réveilles enfin en forme." },
    aide: { ico: "🙋", t: "Aller au centre d'aide", d: "+6 préparation, −2 énergie", e: { prep: 6, energie: -2 }, m: "Une notion bloquée depuis deux semaines vient de se débloquer en vingt minutes." },
    amis: { ico: "🎳", t: "Voir tes amis", d: "+9 moral, −20 $", e: { moral: 9, argent: -20 }, m: "Une soirée à rire : tu reviens la tête légère." },
    quart: { ico: "💼", t: "Prendre un quart de plus", d: "+85 $, −7 énergie", e: { argent: 85, energie: -7 }, m: "Six heures debout, mais ton compte respire." },
    repas: { ico: "🍱", t: "Planifier tes repas", d: "Mini-jeu : dîner avec 12 $", jeu: "diner" },
  },

  scenarios: [
    /* ------------------------------ Cégep ------------------------------ */
    { code: "humaines-sherbrooke", niveau: "cegep", ico: "🧭", titre: "Premiers pas au cégep", lieu: "Sciences humaines · Sherbrooke", accroche: "Personne ne te dit plus quand étudier : apprendre à gérer ta liberté.", difficulte: 1, objectif: 75,
      intro: "Au secondaire, tu réussissais sans trop forcer. Au cégep, tu as des trous de trois heures dans ton horaire, des profs qui ne vérifient pas tes devoirs et des amis toujours prêts à dîner. Tu habites chez tes parents et tu travailles huit heures par semaine. Ta liberté est ton plus grand cadeau… et ton plus grand piège.",
      p: { profil: "cegep-humaines", logement: "famille", ville: "Sherbrooke", travail: 8, trajet: 30, sommeil: 8, sorties: 8, sport: 2, economies: 1200, parents: 0 },
      etapes: [
        { w: 2, t: "Le trou de trois heures", d: "Ton cours finit à 10 h, le prochain commence à 13 h. Tes amis sortent un jeu de cartes à la cafétéria. Ça va se répéter chaque semaine de la session.", pnj: "maya", lieu: "cafe", choix: [
          { t: "Deux heures à la bibliothèque, puis dîner avec eux", e: { etude: 2, prep: 4, moral: 2, bonus: 2 }, m: "Tu rentres à la maison avec la moitié du travail déjà fait. Tes soirées sont libres.", l: "Les trous d'horaire sont des heures d'étude déjà payées en transport : bloque-les dans ton agenda comme un cours." },
          { t: "Jouer aux cartes, tu étudieras ce soir", e: { moral: 6, prep: -4 }, m: "Super avant-midi. Le soir, tu ouvres ton livre… et tu t'endors dessus.", l: "« Ce soir » arrive rarement : l'étude placée tôt dans la journée a plus de chances d'exister." },
          { t: "Retourner chez toi entre les cours", e: { temps: 2, energie: 3, argent: -4 }, m: "Une sieste et deux trajets plus tard, tu arrives essoufflé au cours de 13 h.", l: "Rentrer entre deux cours coûte souvent plus de temps que ça n'en rapporte." } ] },
        { w: 5, t: "Cent vingt pages à lire", d: "En histoire, tu dois lire trois chapitres pour lundi. Tu surlignes tout depuis une heure et tu ne te souviens déjà plus du début.", pnj: "narrateur", lieu: "biblio", choix: [
          { t: "Transformer chaque titre en question, puis lire pour y répondre", e: { prep: 8, energie: -3, bonus: 1 }, m: "Tu lis moins vite, mais tu peux raconter les trois chapitres à ta sœur au souper.", l: "La lecture active (questions, lecture, récitation) bat le surlignage : on retient ce qu'on cherche." },
          { t: "Continuer à surligner jusqu'au bout", e: { prep: 1, energie: -6 }, m: "Tes pages sont jaune fluo. Ta mémoire, elle, est restée blanche.", l: "Surligner donne l'impression d'apprendre sans vraiment faire travailler la mémoire." },
          { t: "Demander un résumé à quelqu'un", e: {}, risque: { p: 0.4, ok: { e: { prep: 4, moral: 1 }, m: "Le résumé est excellent : tu comprends l'essentiel." }, ko: { e: { prep: -4 }, m: "Le résumé portait sur le mauvais chapitre…" } }, l: "Un résumé fait par toi vaut dix résumés reçus : c'est le tri qui fait apprendre." } ] },
        { w: 9, t: "Un prof t'offre son bureau", d: "Ta note de mi-session est correcte, sans plus. Ton prof d'économie passe entre les rangées : « Mes heures de disponibilité sont le mardi. Presque personne ne vient. »", pnj: "prof", lieu: "classe", choix: [
          { t: "Y aller avec trois questions préparées", e: { temps: 1, prep: 8, bonus: 2, moral: 3 }, m: "En vingt minutes, il t'explique ce qu'il attend vraiment dans un développement.", l: "Arriver avec des questions précises transforme une rencontre de prof en cours privé gratuit." },
          { t: "Lui écrire un courriel à la place", e: { prep: 3 }, m: "Il répond en trois lignes. Utile, mais tu sens qu'il y avait plus à dire.", l: "Un courriel règle une question ; une rencontre règle une incompréhension." },
          { t: "Ne pas le déranger", e: { moral: -2 }, m: "Tu gardes tes questions… elles tombent à l'examen.", l: "Les heures de disponibilité font partie du travail du prof : tu ne déranges pas." } ] },
        { w: 13, t: "Quatre remises en huit jours", d: "Deux travaux, un oral et un examen dans la même semaine. Tu regardes ton agenda et ton ventre se noue.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Tout découper en petites tâches sur un calendrier", e: { temps: 1, prep: 8, moral: 4 }, m: "Quatre montagnes deviennent vingt-deux petites collines. Tu en coches trois dès ce soir.", l: "Une tâche de 45 minutes se commence ; un « gros travail » se repousse." },
          { t: "Commencer par le plus facile et voir", e: { prep: 2, moral: -2 }, m: "Le petit travail est parfait. Le gros est commencé la veille, à 23 h.", l: "Commence par ce qui pèse le plus dans la note, pas par ce qui rassure le plus." },
          { t: "Demander un délai à un prof", e: {}, risque: { p: 0.5, ok: { e: { prep: 5, energie: 4, moral: 3 }, m: "Trois jours de plus : tu respires." }, ko: { e: { moral: -4 }, m: "« Le plan de cours est clair », répond-il." } }, l: "Un délai se demande tôt et par écrit : la veille, la réponse est presque toujours non." } ] },
      ] },

    { code: "nature-montreal", niveau: "cegep", ico: "🔬", titre: "Viser haut en sciences", lieu: "Sciences de la nature · Montréal", accroche: "Un programme contingenté en tête, sept cours, et une cote R qui t'obsède.", difficulte: 3, objectif: 85,
      intro: "Tu veux un programme universitaire très contingenté. Autour de toi, tout le monde parle de cote R. Entre les laboratoires, le calcul et la chimie, la charge est lourde et la pression aussi. Il faudra d'excellentes notes, sans t'épuiser avant décembre.",
      p: { profil: "cegep-sciences", logement: "famille", ville: "Montréal", travail: 5, trajet: 45, sommeil: 7.5, sorties: 4, sport: 2, economies: 1000, parents: 40 },
      etapes: [
        { w: 2, t: "La course à la cote R", d: "Dans le corridor, un élève annonce qu'il étudie quarante heures par semaine. « Sinon, oublie ton programme. » Tu sens ton rythme cardiaque monter.", pnj: "felix", lieu: "classe", choix: [
          { t: "Miser sur ta méthode plutôt que sur tes heures", e: { bonus: 3, moral: 3, prep: 3 }, m: "Tu fais moins d'heures que lui, mais tu te testes au lieu de relire. Les premiers exercices vont tout seuls.", l: "Ce n'est pas le nombre d'heures qui compte, c'est ce que ton cerveau fait pendant ces heures." },
          { t: "Doubler tes heures d'étude tout de suite", e: { etude: 12, energie: -9, moral: -5, prep: 6 }, m: "Tu avances vite… et tu bâilles déjà en laboratoire vendredi.", l: "Une session est un marathon de 15 semaines : le sprint de la semaine 2 se paie à la semaine 10." },
          { t: "Ignorer les comparaisons et garder ton plan", e: { moral: 4 }, m: "Tu mets tes écouteurs et tu ouvres ton cahier.", l: "La cote R se calcule par rapport à ton groupe, pas par rapport aux vantardises du corridor." } ] },
        { w: 5, t: "Le problème de physique impossible", d: "Une heure sur le même problème. Tu as la solution complète à la fin du manuel, à deux pages de là.", pnj: "narrateur", lieu: "biblio", choix: [
          { t: "Regarder juste la première ligne, puis recommencer seul", e: { prep: 8, energie: -3 }, m: "Le déclic arrive. Le lendemain, tu refais le problème sans aide, du premier coup.", l: "Un indice, puis un nouvel essai : l'effort de chercher fait apprendre bien plus que la lecture du corrigé." },
          { t: "Lire toute la solution : c'est logique", e: { prep: 1, moral: 1 }, m: "« Ah oui, évidemment. » À l'examen, la page reste blanche.", l: "Comprendre une solution n'est pas savoir la produire : ferme le livre et refais-la." },
          { t: "Mélanger : trois problèmes de chapitres différents", e: { prep: 6, bonus: 1, energie: -3 }, m: "Tu cherches d'abord quelle loi utiliser. C'est exactement ce que demande l'examen.", l: "La pratique entrelacée oblige à choisir la bonne méthode, pas seulement à l'appliquer." } ] },
        { w: 10, t: "Ton corps tire la sonnette", d: "Tu as mal à la tête depuis trois jours et tu as pleuré pour un 82 %. Ta mère s'inquiète.", pnj: "parent", lieu: "chambre", choix: [
          { t: "Prendre une vraie journée de congé et dormir", e: { energie: 14, moral: 8, prep: -2 }, m: "Dimanche sans cahier. Lundi, tu comprends en dix minutes ce qui bloquait depuis jeudi.", l: "Le sommeil fait partie de l'étude : c'est la nuit que la mémoire se consolide." },
          { t: "Consulter les services psychosociaux du collège", e: { temps: 1, moral: 10, energie: 4 }, m: "Une rencontre gratuite et confidentielle. On te donne des outils contre la pression.", l: "Demander de l'aide tôt est une stratégie, pas une faiblesse. C'est gratuit et confidentiel." },
          { t: "Continuer : il reste juste cinq semaines", e: { energie: -10, moral: -8, prep: 4 }, m: "Tu tiens. Mais tu relis trois fois chaque phrase.", l: "Quand la fatigue s'installe, une heure d'étude n'en vaut plus que la moitié." } ] },
        { w: 13, t: "L'annale qui circule", d: "Félix a trouvé cinq anciens examens de chimie que le prof a lui-même déposés en ligne. « On les fait pour vrai, chronométrés ? »", pnj: "felix", lieu: "biblio", choix: [
          { t: "Les faire chronométrés, sans notes", e: { prep: 12, energie: -6, temps: 3 }, m: "Le premier est un désastre, le quatrième est à 84 %. Tu sais exactement quoi revoir.", l: "L'examen blanc montre ce que tu ignores pendant qu'il est encore temps de l'apprendre." },
          { t: "Les lire pour voir le genre de questions", e: { prep: 4 }, m: "Tu connais le format, mais pas tes trous.", l: "Lire un examen blanc, c'est regarder quelqu'un nager." },
          { t: "Les garder pour la veille", e: { prep: 3, moral: -4 }, m: "La veille, tu découvres trois notions oubliées. Trop tard.", l: "Un examen blanc fait la veille ne sert qu'à paniquer : place-le deux semaines avant." } ] },
      ] },

    { code: "soins-troisrivieres", niveau: "cegep", ico: "🩺", titre: "Apprendre à soigner", lieu: "Soins infirmiers · Trois-Rivières", accroche: "Des stages, des termes à mémoriser et de vrais patients : tenir le rythme.", difficulte: 2, objectif: 76,
      intro: "Tu as choisi les soins infirmiers parce que tu veux aider. Tu découvres une technique exigeante : anatomie, laboratoires, stages tôt le matin. Tu vis en colocation et tu travailles dix heures par semaine. Il y a des centaines de termes à retenir, et personne ne veut une infirmière qui devine.",
      p: { profil: "cegep-infirmier", logement: "coloc", ville: "Trois-Rivières", travail: 10, trajet: 20, sommeil: 7.5, sorties: 5, sport: 2, economies: 2200, parents: 250 },
      etapes: [
        { w: 2, t: "206 os et quelques muscles", d: "Premier examen d'anatomie dans deux semaines. Il y a tellement de noms que la liste te donne le vertige.", pnj: "prof", lieu: "labo", choix: [
          { t: "Faire des fiches et les réviser un peu chaque jour", e: { prep: 8, bonus: 3, temps: 2 }, m: "Quinze minutes dans l'autobus, matin et soir. Les noms commencent à venir tout seuls.", l: "Les fiches espacées (système Leitner) sont idéales pour le vocabulaire : un peu, souvent, et surtout ce que tu rates." },
          { t: "Recopier la liste dix fois", e: { prep: 2, energie: -5 }, m: "Ta main fait mal. Ta mémoire hésite entre cubitus et radius.", l: "Copier occupe la main plus que la tête : cache la réponse et force-toi à la retrouver." },
          { t: "Tout apprendre la dernière fin de semaine", e: { moral: 3 }, risque: { p: 0.3, ok: { e: { prep: 3 }, m: "Tu passes de justesse… et tu as tout oublié le lundi suivant." }, ko: { e: { prep: -8, energie: -6 }, m: "Tu mélanges tout à l'examen." } }, l: "Le bourrage de crâne tient quelques jours ; en soins, tu en auras besoin pendant des années." } ] },
        { w: 6, t: "Premier stage, 6 h 30", d: "Devant la chambre 214, tes mains tremblent. Ta superviseure te demande de prendre la tension d'un monsieur qui a l'air impatient.", pnj: "prof", lieu: "stage", choix: [
          { t: "Expliquer à voix haute chaque étape au patient", e: { moral: 9, prep: 6, energie: -4 }, m: "Le monsieur se détend, et toi aussi. Ta superviseure hoche la tête.", l: "Expliquer ce qu'on fait (technique de Feynman) rassure l'autre et révèle tout de suite ce qu'on maîtrise." },
          { t: "Demander de regarder une fois avant d'essayer", e: { prep: 4, moral: 2 }, m: "Elle fait la première, tu fais la deuxième. Tout se passe bien.", l: "En stage, demander est une preuve de jugement : la sécurité du patient passe avant l'orgueil." },
          { t: "Foncer sans dire que tu hésites", e: {}, risque: { p: 0.4, ok: { e: { moral: 6 }, m: "Ça marche ! Ton cœur bat plus vite que celui du patient." }, ko: { e: { moral: -8, prep: -2 }, m: "Le brassard est à l'envers. Moment gênant." } }, l: "Cacher un doute coûte plus cher que de l'avouer, surtout dans une chambre d'hôpital." } ] },
        { w: 10, t: "Nuit de garde ou nuit de sommeil ?", d: "Le CHSLD où tu travailles cherche quelqu'un pour vendredi soir. Ton stage commence samedi à 7 h.", pnj: "patron", lieu: "travail", choix: [
          { t: "Refuser et proposer dimanche après-midi", e: { travail: 4, moral: 2 }, m: "« Dimanche, ça me va aussi. » Il suffisait de proposer.", l: "Un non accompagné d'une autre option passe presque toujours mieux qu'un non tout court." },
          { t: "Accepter : tu as besoin d'argent", e: { travail: 8, energie: -14, prep: -4 }, m: "Tu fais ton stage avec trois heures de sommeil. Ta superviseure le remarque.", l: "La fatigue multiplie les erreurs : avant un stage, le sommeil est une question de sécurité." },
          { t: "Refuser tout net", e: { moral: -1 }, m: "Tu dors neuf heures et tu brilles samedi.", l: "Ton horaire d'études est une raison valable. Tu n'as pas à te justifier longtemps." } ] },
        { w: 13, t: "Pratiquer les calculs de dosage", d: "Une seule erreur de décimale et c'est l'échec à l'examen. Maya, dans ton groupe, propose de s'entraîner ensemble.", pnj: "maya", lieu: "biblio", choix: [
          { t: "S'interroger à tour de rôle, avec des cas inventés", e: { prep: 10, moral: 5, temps: 2 }, m: "Vous inventez des patients absurdes. Vous riez, et vous ne vous trompez plus.", l: "Inventer des questions pour quelqu'un d'autre, c'est étudier deux fois." },
          { t: "Refaire seul tous les exercices du cahier", e: { prep: 7, energie: -4 }, m: "Page après page, le réflexe s'installe.", l: "Pour un calcul, la répétition espacée d'exercices variés bâtit un réflexe fiable." },
          { t: "Mémoriser les formules et espérer", e: { prep: 1 }, m: "Tu connais la formule… mais laquelle utiliser ?", l: "Une formule se comprend en l'utilisant dans des situations différentes." } ] },
      ] },

    { code: "info-quebec", niveau: "cegep", ico: "💻", titre: "Le code et la console", lieu: "Informatique · Québec", accroche: "Un projet de session, une coloc bruyante et un jeu qui vient de sortir.", difficulte: 2, objectif: 75,
      intro: "Tu programmes depuis que tu as douze ans : tu penses que ce sera facile. Mais le cégep, c'est aussi la philo, les maths et des remises chaque semaine. Tu vis en colocation avec deux amis, une grosse télé et beaucoup trop de manettes. Ton pire ennemi s'appelle « encore une partie ».",
      p: { profil: "cegep-informatique", logement: "coloc", ville: "Québec", travail: 10, trajet: 25, sommeil: 7, sorties: 7, sport: 1, economies: 2900, parents: 300 },
      etapes: [
        { w: 2, t: "« Encore une partie »", d: "Il est 21 h. Ton devoir de programmation est pour demain. Ton équipe t'attend en ligne : « Juste une, promis ! »", pnj: "felix", lieu: "chambre", choix: [
          { t: "Trois blocs de 25 minutes, puis une partie", e: { prep: 6, moral: 4, bonus: 1 }, m: "À 22 h 30, le devoir est remis. La partie est bien meilleure sans culpabilité.", l: "La technique Pomodoro aide à commencer : 25 minutes, c'est toujours possible, et la récompense vient après." },
          { t: "Une partie d'abord", e: { moral: 5, energie: -9, prep: -5 }, m: "Il est 1 h 40. Le devoir compile, mais ne fonctionne pas.", l: "La récompense placée avant l'effort devient… toute la soirée." },
          { t: "Débrancher la console jusqu'à vendredi", e: { prep: 5, moral: -4 }, m: "Radical et efficace. Tes colocs te regardent comme un extraterrestre.", l: "Éloigner la tentation demande moins de volonté que d'y résister dix fois par soir." } ] },
        { w: 5, t: "Le bogue de minuit", d: "Ton programme plante et tu ne sais pas pourquoi. L'intelligence artificielle te propose une solution toute faite.", pnj: "narrateur", lieu: "info", choix: [
          { t: "Expliquer ton code ligne par ligne à un canard en plastique", e: { prep: 8, moral: 4 }, m: "À la ligne 14, tu t'arrêtes net : « Attends… ça ne fait pas ce que je dis ! » Trouvé.", l: "Expliquer à voix haute fait apparaître l'erreur : les programmeurs appellent ça la méthode du canard." },
          { t: "Demander à l'IA d'expliquer l'erreur, pas de la corriger", e: { prep: 5, temps: 1 }, m: "Tu comprends la cause et tu écris la correction toi-même.", l: "Une IA peut servir de tuteur si tu fais le travail. Vérifie toujours ce que ton prof autorise." },
          { t: "Coller la solution de l'IA telle quelle", e: { energie: 3 }, risque: { p: 0.45, ok: { e: { prep: -3 }, m: "Ça fonctionne. Tu ne sais pas pourquoi." }, ko: { e: { prep: -10, moral: -8 }, m: "Le prof te demande d'expliquer ton code. Silence." } }, l: "Remettre un travail que tu ne peux pas expliquer, c'est risquer le plagiat et rater l'examen." } ] },
        { w: 9, t: "La dissertation de philo", d: "Tu as 92 % en programmation et 54 % en philosophie. Les cours de formation générale comptent autant pour obtenir ton diplôme.", pnj: "prof", lieu: "classe", choix: [
          { t: "Traiter la dissertation comme un programme : plan, modules, tests", e: { prep: 9, moral: 4 }, m: "Une idée par paragraphe, chacune avec sa preuve. Ton prof écrit : « Enfin structuré ! »", l: "Une force dans une matière peut servir de méthode dans une autre." },
          { t: "Aller au centre d'aide en français", e: { temps: 2, prep: 6, bonus: 2 }, m: "Une tutrice repasse ton plan avec toi. Ta conclusion a enfin du sens.", l: "Les centres d'aide sont gratuits, et les meilleurs élèves les utilisent aussi." },
          { t: "Mettre toute ton énergie en programmation", e: { prep: -5, moral: 2 }, m: "Ton projet est superbe. Ta session, elle, est en danger.", l: "Un cours échoué se reprend : une session de plus coûte plus cher que quelques heures d'aide." } ] },
        { w: 13, t: "Le projet final ne marche qu'à moitié", d: "Remise dans dix jours. Tu avais prévu douze fonctions, cinq fonctionnent.", pnj: "felix", lieu: "info", choix: [
          { t: "Couper des fonctions et finir proprement", e: { prep: 9, moral: 5, energie: -3 }, m: "Cinq fonctions parfaites et bien documentées. Le prof est impressionné par la finition.", l: "Un petit projet terminé vaut plus qu'un grand projet presque fini." },
          { t: "Coder jour et nuit pour tout livrer", e: { energie: -16, prep: 6 }, risque: { p: 0.35, ok: { e: { prep: 8, moral: 8 }, m: "Incroyable : tout fonctionne à 4 h du matin !" }, ko: { e: { prep: -6, moral: -5 }, m: "Une correction de 3 h du matin a tout brisé." } }, l: "Après minuit, on ajoute autant de bogues qu'on en règle." },
          { t: "Demander de l'aide à un finissant", e: { temps: 2, prep: 7, moral: 2 }, m: "Il pointe ton erreur d'architecture en cinq minutes.", l: "Un regard neuf voit en cinq minutes ce que tu cherches depuis cinq jours." } ] },
      ] },

    { code: "arts-montreal", niveau: "cegep", ico: "🎨", titre: "L'appart et l'atelier", lieu: "Arts, lettres et communication · Montréal", accroche: "Un appartement à payer, seize heures d'emploi et un portfolio à monter.", difficulte: 3, objectif: 72,
      intro: "Tu as quitté la région pour Montréal, avec tes pinceaux et un bail à ton nom en colocation. Tu travailles seize heures par semaine dans un café pour payer le loyer. Il te reste peu d'heures pour créer, et encore moins pour dormir. L'argent et l'énergie seront tes deux vraies matières.",
      p: { profil: "cegep-arts", logement: "coloc", ville: "Montréal", travail: 16, trajet: 30, sommeil: 7.5, sorties: 5, sport: 1, economies: 1600, parents: 250 },
      etapes: [
        { w: 2, t: "Une demande à remplir", d: "Une affiche dans le corridor : « As-tu fait ta demande d'aide financière aux études ? » Tu pensais que c'était seulement pour l'université.", pnj: "conseillere", lieu: "classe", choix: [
          { t: "Remplir la demande cette semaine avec elle", e: { temps: 3, argent: 600, moral: 6 }, m: "Prêt et bourse : un premier versement arrive. Tu respires enfin.", l: "L'aide financière aux études existe aussi au cégep. Une partie peut être une bourse, qui ne se rembourse pas." },
          { t: "Le faire plus tard", e: { moral: 1 }, m: "Le formulaire reste dans ton sac, sous un sandwich.", l: "Chaque semaine d'attente retarde le premier versement : c'est la démarche la mieux payée de ta session." },
          { t: "Demander des heures de plus au café", e: { travail: 5, energie: -7 }, m: "L'argent rentre, les heures de création sortent.", l: "Au-delà d'environ 15 à 20 heures d'emploi par semaine, les études en souffrent souvent." } ] },
        { w: 5, t: "La page blanche", d: "Ton premier projet de création est dû vendredi. Tu as une feuille, un crayon et aucune idée depuis quatre jours.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Une carte mentale : tout noter, sans juger", e: { prep: 8, moral: 5 }, m: "Du mot « gare » partent vingt-trois branches. La dix-septième est géniale.", l: "La carte mentale sépare deux gestes qui se nuisent : produire des idées, puis les trier." },
          { t: "Attendre l'inspiration", e: { moral: -5, prep: -4 }, m: "Elle arrive jeudi à 23 h. Elle est fatiguée, elle aussi.", l: "L'inspiration vient plus souvent à ceux qui ont déjà commencé." },
          { t: "Visiter une galerie gratuite avec un carnet", e: { temps: 3, moral: 6, prep: 4 }, m: "Trois croquis, une couleur volée à un tableau : ton projet démarre.", l: "Nourrir son regard, c'est aussi étudier, si on prend des notes." } ] },
        { w: 9, t: "Ton gérant change ton horaire", d: "Quatre fermetures d'affilée, dont la veille de ton oral de littérature.", pnj: "patron", lieu: "cafe", choix: [
          { t: "Montrer ton calendrier d'évaluations et négocier", e: { moral: 3 }, risque: { p: 0.7, ok: { e: { energie: 6, prep: 3 }, m: "« Fallait me le dire avant ! » Il échange deux quarts." }, ko: { e: { energie: -8 }, m: "Il refuse : tu fermes quatre soirs." } }, l: "Donne tes dates d'examens à ton employeur dès la première semaine : c'est plus facile à dire en septembre." },
          { t: "Accepter les quatre fermetures", e: { travail: 6, energie: -13, prep: -5 }, m: "Ton oral de littérature sent le café, au sens propre.", l: "Un quart rapporte une centaine de dollars ; un cours échoué coûte une session." },
          { t: "Trouver un collègue pour échanger", e: { temps: 1, moral: 1, energie: 2 }, m: "Deux messages et c'est réglé. Tu lui devras un samedi.", l: "Un bon réseau au travail vaut un bon horaire." } ] },
        { w: 12, t: "Exposer tes œuvres", d: "L'asso étudiante organise une expo de fin de session. Il reste une place sur le mur du fond.", pnj: "maya", lieu: "cafe", choix: [
          { t: "Accrocher trois œuvres, même imparfaites", e: { temps: 4, moral: 10, energie: -4 }, risque: { p: 0.4, ok: { e: { argent: 120, moral: 6 }, m: "Tu vends une toile ! 120 $ et un énorme sourire." }, ko: { e: {}, m: "Pas de vente, mais ton prof te propose de garder une œuvre pour le collège." } }, l: "Montrer un travail imparfait fait progresser plus vite que cacher un travail presque parfait." },
          { t: "Aider à monter l'expo des autres", e: { temps: 3, moral: 5 }, m: "Tu apprends à éclairer un mur et tu rencontres six artistes.", l: "Aider est la façon la plus simple d'entrer dans un milieu." },
          { t: "Te concentrer sur les examens", e: { prep: 5, moral: -3 }, m: "Tu regardes les photos du vernissage sur ton téléphone.", l: "Choisir, c'est renoncer : l'important est de le faire exprès." } ] },
      ] },

    /* ------------------------------ Université ------------------------------ */
    { code: "genie-quebec", niveau: "uni", ico: "⚙️", titre: "Survivre au génie", lieu: "Génie · Québec", accroche: "Quinze crédits, des laboratoires à la chaîne et une première note à 48 %.", difficulte: 3, objectif: 75,
      intro: "Au cégep, tu étais parmi les meilleurs. Dans l'auditorium de deux cents places, tout le monde l'était. Les cours vont vite, les devoirs s'empilent et les autres ont l'air de tout comprendre (ce n'est qu'un air). Tu vis en résidence, à cinq minutes des cours, avec une cafétéria trop chère.",
      p: { profil: "uni-genie", logement: "residence", ville: "Québec", travail: 6, trajet: 10, sommeil: 7, sorties: 5, sport: 2, economies: 4900, parents: 350 },
      etapes: [
        { w: 2, t: "Deux cents personnes, aucune question", d: "Au tableau, le prof saute trois étapes. Personne ne lève la main. Toi non plus, tu n'as pas compris.", pnj: "prof", lieu: "classe", choix: [
          { t: "Lever la main", e: { prep: 6, moral: 3 }, m: "Un soupir de soulagement parcourt la salle : cent quatre-vingt-dix-neuf personnes te remercient en silence.", l: "Si tu te poses la question, la moitié de la salle se la pose aussi." },
          { t: "Prendre tes notes en Cornell et noter la question en marge", e: { prep: 5, bonus: 3 }, m: "Le soir, ta colonne de questions devient ton plan d'étude.", l: "La méthode Cornell transforme tes notes en outil d'étude : questions à gauche, notes à droite, résumé en bas." },
          { t: "Photographier le tableau", e: { prep: -2 }, m: "Tu as 214 photos de tableaux. Tu n'en ouvriras aucune.", l: "Une photo note à ta place, mais elle ne comprend pas à ta place." } ] },
        { w: 5, t: "48 % au premier devoir", d: "Tu n'as jamais eu une note pareille. Tu refermes la copie avant que ton voisin la voie.", pnj: "felix", lieu: "biblio", choix: [
          { t: "Refaire chaque question ratée jusqu'à la réussir", e: { prep: 10, energie: -5, moral: 2 }, m: "Tu trouves un motif : trois erreurs sur quatre viennent de la même notion.", l: "Une copie ratée est une liste d'étude sur mesure. Classe tes erreurs : notion, méthode ou inattention ?" },
          { t: "Former un groupe d'étude avec deux voisins", e: { temps: 2, moral: 7, prep: 5, bonus: 1 }, m: "Surprise : ils ont eu 44 et 51. Vous vous donnez rendez-vous le mercredi.", l: "On se croit souvent le seul à avoir de la difficulté : en parler change tout." },
          { t: "Te dire que le génie n'est pas pour toi", e: { moral: -10, prep: -3 }, m: "Tu regardes les autres programmes jusqu'à 2 h du matin.", l: "Une première note mesure ton adaptation, pas ton intelligence. Attends la mi-session avant de juger." } ] },
        { w: 9, t: "Le club de robotique recrute", d: "Une équipe d'étudiants construit un véhicule pour une compétition. Il faut six heures par semaine.", pnj: "maya", lieu: "labo", choix: [
          { t: "Embarquer, mais trois heures par semaine", e: { temps: 3, moral: 8, stageEte: true }, m: "Ils acceptent. Tu soudes ta première pièce, et un recruteur prend ton nom.", l: "Les projets étudiants comptent beaucoup dans un CV de première année, et l'engagement se négocie." },
          { t: "Plonger à fond : six heures", e: { temps: 6, moral: 11, energie: -7, prep: -5, stageEte: true }, m: "C'est la meilleure partie de ta semaine. Ton cours de calcul, lui, attend.", l: "Une passion peut dévorer une session : fixe une limite d'heures avant de commencer." },
          { t: "Attendre la session d'hiver", e: { prep: 3 }, m: "Tu notes la date du prochain recrutement.", l: "Dire « pas maintenant » avec une date, c'est garder la porte ouverte." } ] },
        { w: 13, t: "Le formulaire d'examen", d: "Une seule feuille de notes est permise à l'examen final de mécanique.", pnj: "narrateur", lieu: "biblio", choix: [
          { t: "La bâtir toi-même en triant l'essentiel", e: { prep: 11, energie: -3 }, m: "À l'examen, tu ne la regardes presque pas : la préparer t'a tout appris.", l: "Résumer un cours sur une feuille force à décider ce qui compte : c'est là que l'apprentissage se fait." },
          { t: "Utiliser celle d'un ami", e: { prep: 2 }, m: "Elle est belle. Tu ne trouves rien dessus.", l: "Une feuille de notes sert surtout à celui qui l'a écrite." },
          { t: "Tout écrire en lettres minuscules", e: { prep: 3, energie: -4 }, m: "Chef-d'œuvre de calligraphie. Il te faudrait une loupe.", l: "Trop d'information équivaut à aucune information." } ] },
      ] },

    { code: "psycho-montreal", niveau: "uni", ico: "🧠", titre: "Première de la famille", lieu: "Psychologie · Montréal", accroche: "Personne à la maison n'est allé à l'université : tu découvres les codes en marchant.", difficulte: 2, objectif: 78,
      intro: "Tes parents sont fiers et un peu perdus : personne dans la famille n'a fait l'université. Plan de cours, crédits, références en style APA… tu apprends un vocabulaire autant qu'une matière. Tu vis en colocation, tu travailles douze heures et tu vises la maîtrise plus tard : les notes comptent.",
      p: { profil: "uni-sociales", logement: "coloc", ville: "Montréal", travail: 12, trajet: 35, sommeil: 7.5, sorties: 5, sport: 2, economies: 4700, parents: 350 },
      etapes: [
        { w: 2, t: "Le plan de cours de onze pages", d: "Cinq cours, cinq plans, cinquante-cinq pages. Ta coloc met les siens au recyclage.", pnj: "jade", lieu: "chambre", choix: [
          { t: "Reporter toutes les dates dans un seul calendrier", e: { temps: 1, bonus: 3, moral: 4 }, m: "Tu vois tout de suite la semaine 11 : trois remises. Tu commenceras tôt.", l: "Une heure de planification en semaine 2 évite la panique de la semaine 11." },
          { t: "Lire seulement les dates d'examens", e: { prep: 1 }, m: "Tu rates une ligne : « résumé critique, 10 % ».", l: "Un plan de cours est un contrat : les pondérations te disent où mettre tes heures." },
          { t: "Faire comme Jade", e: { moral: 2, prep: -5 }, m: "Trois semaines plus tard : « Quel travail ? »", l: "Les règles du jeu sont écrites : les ignorer, c'est jouer à l'aveugle." } ] },
        { w: 4, t: "Le syndrome de l'imposteur", d: "En atelier, tout le monde cite des auteurs. Tu as l'impression qu'on va découvrir que tu n'as rien à faire ici.", pnj: "maya", lieu: "classe", choix: [
          { t: "En parler à Maya après le cours", e: { moral: 10 }, m: "« Moi aussi ! Je pensais être la seule. » Vous éclatez de rire.", l: "Ce sentiment a un nom, et il touche beaucoup d'étudiants, surtout les premiers de leur famille." },
          { t: "Trouver une mentore dans les services aux étudiants", e: { temps: 1, moral: 7, bonus: 2 }, m: "Une finissante au même parcours te donne ses trucs pour les lectures.", l: "Beaucoup d'universités ont des programmes de mentorat gratuits : il suffit de demander." },
          { t: "Te taire et prendre des notes", e: { moral: -6, prep: 2 }, m: "Tu as compris la matière. Tu rentres seule, encore.", l: "Le silence confirme le doute ; la conversation le dégonfle." } ] },
        { w: 9, t: "Un article scientifique en anglais", d: "Trente pages, douze tableaux et le mot « heteroscedasticity ». La remise est dans six jours.", pnj: "narrateur", lieu: "biblio", choix: [
          { t: "Lire d'abord le résumé, la discussion, puis le reste", e: { prep: 9, energie: -3 }, m: "Tu sais où l'article veut aller avant d'entrer dans les détails. Tout s'éclaire.", l: "Un article ne se lit pas du début à la fin : résumé, conclusion, figures, puis méthode." },
          { t: "Tout traduire mot à mot", e: { prep: 2, energie: -9, temps: 3 }, m: "À la page 6, il est minuit.", l: "On cherche le sens d'un article, pas chacun de ses mots." },
          { t: "Demander l'aide d'une bibliothécaire", e: { temps: 1, prep: 7, bonus: 1 }, m: "Elle te montre comment lire les tableaux et citer sans erreur.", l: "Les bibliothécaires universitaires sont des spécialistes de la recherche, et elles adorent les questions." } ] },
        { w: 12, t: "Enseigner pour comprendre", d: "Ta mère t'appelle : « Explique-moi donc ce que tu apprends ! » Ton examen de statistiques est dans deux semaines.", pnj: "parent", lieu: "chambre", choix: [
          { t: "Lui expliquer l'écart type avec ses tartes", e: { prep: 10, moral: 8, temps: 1 }, m: "« Donc mes tartes varient peu ! » Elle a compris. Toi aussi, pour de vrai.", l: "Si tu peux l'expliquer simplement, tu l'as compris. C'est toute la technique de Feynman." },
          { t: "Lui dire que c'est trop compliqué", e: { moral: -4 }, m: "Un petit silence au bout du fil.", l: "« C'est trop compliqué à expliquer » veut souvent dire « je ne le maîtrise pas encore »." },
          { t: "La rappeler après l'examen", e: { prep: 3, moral: -2 }, m: "Tu étudies bien, mais tu as raté une belle occasion.", l: "Tes proches n'ont pas besoin de connaître la matière pour t'aider à l'apprendre." } ] },
      ] },

    { code: "parent-gatineau", niveau: "uni", ico: "👶", titre: "Études et biberons", lieu: "Sciences infirmières · Gatineau", accroche: "Retour aux études avec un enfant de trois ans : chaque heure compte double.", difficulte: 3, objectif: 72,
      intro: "Tu retournes aux études avec un petit de trois ans et beaucoup de courage. Pas de nuits blanches possibles : à 6 h, quelqu'un veut des céréales. Tes heures d'étude sont courtes, découpées et précieuses. La bonne nouvelle : personne n'est plus organisé qu'un parent étudiant.",
      p: { profil: "uni-sante", logement: "coloc", ville: "Gatineau", travail: 8, trajet: 25, sommeil: 6.5, sorties: 2, sport: 1, economies: 3500, parents: 700, etude: 20 },
      etapes: [
        { w: 2, t: "La garderie appelle", d: "« Votre petit fait de la fièvre. » Ton laboratoire obligatoire commence dans une heure.", pnj: "narrateur", lieu: "classe", choix: [
          { t: "Aller le chercher et écrire tout de suite à la prof", e: { prep: -3, moral: 4 }, m: "Elle répond en dix minutes : « Reprise jeudi, prenez soin de lui. »", l: "Prévenir avant, par écrit, ouvre presque toutes les portes. Demande dès le début la politique pour parents étudiants." },
          { t: "Appeler ta mère à la rescousse", e: { moral: -1, prep: 3 }, m: "Elle arrive avec de la soupe. Tu fais ton laboratoire, le cœur ailleurs.", l: "Un plan B de garde se prépare en semaine 1, pas le jour de la fièvre." },
          { t: "Aller au labo et espérer que ça passe", e: { prep: 2, moral: -9, energie: -5 }, m: "La garderie rappelle trois fois.", l: "On ne peut pas apprendre avec la tête ailleurs." } ] },
        { w: 5, t: "Vingt minutes de sieste", d: "Il dort enfin. Tu as vingt minutes devant toi, peut-être trente.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Un bloc de fiches de pharmacologie", e: { prep: 8, bonus: 2 }, m: "Vingt fiches révisées. C'est peu, mais c'est la quatrième fois cette semaine.", l: "Plusieurs petites séances espacées valent mieux qu'un long bloc : la contrainte des parents est une bonne méthode." },
          { t: "Dormir toi aussi", e: { energie: 10, moral: 3 }, m: "La meilleure sieste de ta vie.", l: "Une courte sieste améliore l'attention : ce n'est pas du temps perdu." },
          { t: "Le ménage", e: { moral: 1, energie: -3 }, m: "La cuisine brille. Le chapitre 4 attend toujours.", l: "Garde tes moments de tête claire pour ce que toi seul peux faire." } ] },
        { w: 10, t: "La demande de bourse", d: "La conseillère te parle d'une bourse pour parents aux études. Il faut une lettre et deux documents.", pnj: "conseillere", lieu: "classe", choix: [
          { t: "Écrire la lettre en deux soirs", e: { temps: 3, energie: -3 }, risque: { p: 0.65, ok: { e: { argent: 750, moral: 10 }, m: "Bourse accordée : 750 $ ! Tu danses dans la cuisine avec le petit." }, ko: { e: { moral: -2 }, m: "Pas cette fois, mais ta lettre servira pour l'hiver." } }, l: "Beaucoup de bourses reçoivent peu de demandes : le dossier se réutilise d'une année à l'autre." },
          { t: "Pas le temps", e: {}, m: "Tu ranges le dépliant dans le tiroir des choses à faire.", l: "Trois heures de dossier pour quelques centaines de dollars : c'est souvent le meilleur salaire de la session." },
          { t: "Demander de l'aide pour la rédiger", e: { temps: 2, moral: 3 }, risque: { p: 0.75, ok: { e: { argent: 750, moral: 8 }, m: "Relue et corrigée, ta lettre fait mouche : 750 $." }, ko: { e: {}, m: "Dossier refusé de peu. La conseillère t'en propose deux autres." } }, l: "Les services aux étudiants relisent gratuitement les demandes de bourses." } ] },
        { w: 13, t: "Étudier avec un assistant de trois ans", d: "« Tu fais quoi ? » Il grimpe sur tes genoux, devant le schéma du cœur.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Lui raconter le trajet du sang comme une histoire", e: { prep: 9, moral: 10 }, m: "« Et là, le globule rouge prend l'autobus ! » À l'examen, tu revois l'autobus.", l: "Transformer une notion en histoire crée des indices de rappel puissants." },
          { t: "Lui installer une « table d'étude » à côté", e: { prep: 6, moral: 6 }, m: "Il dessine, tu révises. Quarante minutes de paix.", l: "Montrer l'exemple de l'étude, c'est aussi investir dans la sienne." },
          { t: "Mettre un dessin animé en boucle", e: { prep: 5, moral: -3 }, m: "Efficace. Tu connais aussi la chanson par cœur.", l: "La solution parfaite n'existe pas toujours : une bonne session se bâtit aussi de compromis." } ] },
      ] },

    { code: "baa-troisrivieres", niveau: "uni", ico: "📈", titre: "Étudier et entreprendre", lieu: "Administration des affaires · Trois-Rivières", accroche: "Seize heures d'emploi, une petite entreprise et un bac : tout concilier.", difficulte: 2, objectif: 73,
      intro: "Le jour, tu étudies la gestion. Le soir et la fin de semaine, tu la pratiques : seize heures au magasin et une petite boutique en ligne de chandelles. Tu apprends plus vite que les autres, quand tu es réveillé en classe.",
      p: { profil: "uni-admin", logement: "coloc", ville: "Trois-Rivières", travail: 16, trajet: 20, sommeil: 7.5, sorties: 4, sport: 2, economies: 3500, parents: 0 },
      etapes: [
        { w: 2, t: "Une grosse commande", d: "Une boutique veut quarante chandelles pour samedi. Ton devoir de comptabilité est pour vendredi.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Négocier la livraison à mercredi prochain", e: { argent: 220, moral: 4, temps: 4 }, m: "« Aucun problème. » Tu remets ton devoir et tu livres à temps.", l: "Avant de sacrifier l'étude, demande si l'échéance bouge : souvent, oui." },
          { t: "Tout faire cette semaine", e: { argent: 220, energie: -12, prep: -4 }, m: "Quarante chandelles, zéro sommeil, une colonne de débits à l'envers.", l: "Deux priorités en même temps, c'est une priorité mal faite." },
          { t: "Refuser la commande", e: { moral: -3, prep: 3 }, m: "Ton devoir est impeccable. La boutique trouve quelqu'un d'autre.", l: "Dire non coûte un contrat ; dire oui à tout coûte une session." } ] },
        { w: 5, t: "Le cas de marketing", d: "Le prof distribue une étude de cas : une petite entreprise en ligne qui stagne. On dirait la tienne.", pnj: "prof", lieu: "classe", choix: [
          { t: "Proposer ta boutique comme cas réel", e: { prep: 9, moral: 7, bonus: 1 }, m: "Tout le groupe travaille sur tes chandelles. Tu repars avec un plan et un A.", l: "Relier la matière à un projet personnel la rend plus facile à retenir." },
          { t: "Faire le cas prévu, avec un bon plan", e: { prep: 6 }, m: "Solide et efficace.", l: "Pour une étude de cas : problème, causes, options, recommandation, dans cet ordre." },
          { t: "Déléguer aux autres membres de l'équipe", e: { energie: 4 }, risque: { p: 0.5, ok: { e: { prep: 1 }, m: "Ils font du bon travail… sans toi." }, ko: { e: { prep: -6, moral: -4 }, m: "Ton équipe en parle au prof." } }, l: "Déléguer sans suivre, c'est abandonner poliment." } ] },
        { w: 9, t: "Le tableau des heures", d: "Tu calcules : cours, magasin, chandelles, étude. Le total dépasse soixante heures.", pnj: "narrateur", lieu: "biblio", choix: [
          { t: "Réduire le magasin de cinq heures", e: { travailFixe: -5, energie: 8, moral: 4, prep: 4 }, m: "Tu perds un peu d'argent et tu retrouves tes soirées.", l: "Le temps est un budget : on ne peut pas dépenser plus de 168 heures par semaine." },
          { t: "Fermer la boutique jusqu'en janvier", e: { energie: 6, moral: -4, prep: 5 }, m: "Un message à tes clients : « De retour en janvier ! » Dix t'écrivent bonne chance.", l: "Mettre un projet en pause n'est pas l'abandonner." },
          { t: "Tout garder et dormir moins", e: { energie: -14, moral: -5 }, m: "Tu bois ton quatrième café en gestion… du temps.", l: "Le sommeil est la première dépense qu'on coupe et la plus chère à rembourser." } ] },
        { w: 12, t: "La vente du temps des fêtes", d: "Les commandes explosent, les examens finaux aussi.", pnj: "maya", lieu: "cafe", choix: [
          { t: "Engager Maya dix heures pour l'emballage", e: { argent: 180, moral: 5, energie: 2 }, m: "Elle emballe mieux que toi. Tu gardes le profit et tes soirées d'étude.", l: "Payer quelqu'un pour une tâche simple peut acheter ton temps le plus précieux." },
          { t: "Fixer une date limite de commandes", e: { argent: 140, prep: 3 }, m: "Après le 5 décembre, c'est fermé. Les clients respectent.", l: "Une limite claire et annoncée d'avance protège tes examens." },
          { t: "Accepter toutes les commandes", e: { argent: 380, energie: -14, prep: -9 }, m: "Record de ventes. Record de café aussi.", l: "Le meilleur mois de ventes peut être le pire mois de notes : décide ce qui passe en premier." } ] },
      ] },

    { code: "info-saguenay", niveau: "uni", ico: "🏔️", titre: "Loin de chez toi", lieu: "Informatique · Saguenay", accroche: "Huit heures de route te séparent de ta famille : se bâtir une nouvelle vie.", difficulte: 1, objectif: 74,
      intro: "Ton village est à huit heures de route. Tu ne connais personne ici, sauf le chauffeur d'autobus qui te salue déjà. Tu vis en résidence, tu travailles un peu et tes cours te plaisent. Ton défi n'est pas dans les livres : c'est dimanche soir, quand la résidence est silencieuse.",
      p: { profil: "uni-info", logement: "residence", ville: "Saguenay", travail: 8, trajet: 10, sommeil: 7.5, sorties: 4, sport: 2, economies: 4200, parents: 250 },
      etapes: [
        { w: 2, t: "Dimanche soir", d: "La résidence est vide. Tu regardes les photos du chalet. Il reste treize semaines.", pnj: "narrateur", lieu: "chambre", choix: [
          { t: "Cogner à la porte d'à côté avec des biscuits", e: { moral: 11 }, m: "La porte s'ouvre sur quatre personnes et un jeu de société. « On cherchait justement un cinquième ! »", l: "Les premières semaines, tout le monde cherche des amis : c'est le moment le plus facile pour oser." },
          { t: "Appeler ta famille", e: { moral: 6, temps: 1 }, m: "Ton chien aboie au téléphone. Tu ris, puis tu pleures un peu, puis ça va.", l: "Garder un rendez-vous régulier avec ses proches aide à traverser l'ennui." },
          { t: "Prendre l'autobus et rentrer chaque fin de semaine", e: { argent: -160, temps: 14, energie: -8, moral: 4 }, m: "Seize heures de route. Tu étudies mal en autobus.", l: "Rentrer trop souvent au début ralentit l'adaptation : essaie d'abord trois semaines sur place." } ] },
        { w: 5, t: "Un groupe d'étude international", d: "Dans ton cours d'algorithmique, trois étudiants de trois pays cherchent quelqu'un pour réviser le mercredi.", pnj: "felix", lieu: "info", choix: [
          { t: "Embarquer, chacun prépare un sujet à enseigner", e: { prep: 9, moral: 7, bonus: 2, temps: 2 }, m: "Tu expliques la récursivité avec des poupées russes. Tout le monde comprend, toi le premier.", l: "Un groupe d'étude fonctionne quand chacun arrive préparé et enseigne sa part." },
          { t: "Y aller pour écouter", e: { prep: 3, moral: 5 }, m: "Tu te fais des amis, et tu comprends la moitié.", l: "Dans un groupe, celui qui parle est celui qui apprend le plus." },
          { t: "Réviser seul, c'est plus rapide", e: { prep: 5, moral: -4 }, m: "Rapide, oui. Un peu silencieux aussi.", l: "Étudier seul puis vérifier en groupe combine le meilleur des deux." } ] },
        { w: 9, t: "Première tempête", d: "Quarante centimètres de neige. L'université est fermée jeudi.", pnj: "jade", lieu: "chambre", choix: [
          { t: "Avancer ton travail le matin, glisser l'après-midi", e: { prep: 7, moral: 8, energie: -2 }, m: "Le travail avance et tu as de la neige jusque dans les oreilles.", l: "Un plaisir prévu après l'étude aide à commencer, et à finir." },
          { t: "Pelleter les entrées du quartier", e: { argent: 90, energie: -7, moral: 3 }, m: "Trois entrées, 90 $ et un chocolat chaud offert par une voisine.", l: "Les imprévus sont parfois des occasions, si on sort de chez soi." },
          { t: "Tout regarder en rafale", e: { energie: 5, moral: 3, prep: -3 }, m: "Une saison complète. Tu as oublié de manger.", l: "Se reposer, oui ; mais choisis ton repos au lieu de le subir." } ] },
        { w: 13, t: "Rentrer avant les finaux ?", d: "C'est l'anniversaire de ton grand-père. Huit heures de route, à deux semaines des examens.", pnj: "parent", lieu: "chambre", choix: [
          { t: "Y aller en planifiant l'étude dans l'autobus", e: { argent: -80, moral: 12, prep: 2, energie: -4 }, m: "Fiches à l'aller, gâteau sur place, examens blancs au retour.", l: "Une planification réaliste permet souvent de ne pas choisir entre l'étude et les gens qu'on aime." },
          { t: "L'appeler en vidéo avec toute la résidence", e: { moral: 8, prep: 4 }, m: "Quinze inconnus lui chantent bonne fête. Il en parle encore.", l: "La présence se mesure à l'attention, pas aux kilomètres." },
          { t: "T'excuser et étudier", e: { prep: 6, moral: -7 }, m: "Tu avances bien. Tu penses au gâteau.", l: "Un moral à plat fait aussi baisser les notes : compte-le dans ton calcul." } ] },
      ] },
  ],

  /* Surprises : effet immédiat (ton bon ou mauvais). Mêmes conditions que les imprévus (si, de, a). */
  surprises: [
    { id: "s-cours-annule", ton: "bon", ico: "🎈", lieu: "classe", t: "Cours annulé !", d: "Ton prof est absent : trois heures tombent du ciel.", e: { energie: 5, prep: 2 }, l: "Une heure imprévue est idéale pour avancer une petite tâche de ta liste." },
    { id: "s-soupe", ton: "bon", ico: "🍲", lieu: "chambre", t: "Des petits plats dans le congélateur", d: "Ta mère t'envoie six repas congelés et un mot d'encouragement.", e: { argent: 40, energie: 5, moral: 5 }, l: "Accepter l'aide des proches libère du temps et de l'argent." },
    { id: "s-livre", ton: "bon", ico: "📗", lieu: "biblio", t: "Manuel disponible à la réserve", d: "Le livre que tu allais acheter 95 $ est à la bibliothèque.", e: { argent: 95, moral: 3 }, de: 2, a: 5, l: "Avant d'acheter un manuel, vérifie la réserve de la bibliothèque et les livres usagés." },
    { id: "s-mention", ton: "bon", ico: "🌟", lieu: "classe", t: "Ton travail cité en exemple", d: "Le prof projette ton introduction devant tout le groupe.", e: { moral: 9, prep: 2 }, de: 5, l: "Garde tes meilleurs travaux : ils serviront de modèles et d'exemples pour tes demandes." },
    { id: "s-soleil", ton: "bon", ico: "☀️", lieu: "rue", t: "Un cadeau d'octobre", d: "Vingt-quatre degrés en octobre : tu révises tes fiches au parc.", e: { moral: 6, energie: 4 }, de: 6, a: 9, l: "Changer de lieu d'étude aide la mémoire : elle associe la matière à plusieurs contextes." },
    { id: "s-pourboires", ton: "bon", ico: "💵", lieu: "travail", t: "Gros pourboires samedi", d: "Un groupe de touristes a laissé un généreux pourboire.", e: { argent: 75, moral: 4 }, si: (p) => p.travail > 0, l: "L'argent imprévu a deux bonnes places : le coussin d'urgence et les frais de la prochaine session." },
    { id: "s-gym", ton: "bon", ico: "🏀", lieu: "gym", t: "Partie improvisée", d: "Quelqu'un cherchait un joueur de plus. Tu ris pendant une heure.", e: { moral: 6, energie: 3 }, l: "Bouger améliore l'attention pour les heures qui suivent : place le sport avant l'étude." },
    { id: "s-notes", ton: "bon", ico: "🤝", lieu: "biblio", t: "Un voisin te passe ses notes", d: "Tu avais manqué un cours. Ses notes sont magnifiques.", e: { prep: 5, moral: 3 }, l: "Trouve une personne par cours avec qui échanger des notes dès la première semaine." },
    { id: "s-remboursement", ton: "bon", ico: "🏦", lieu: "chambre", t: "Crédit d'impôt déposé", d: "Le crédit pour la solidarité arrive dans ton compte.", e: { argent: 60, moral: 3 }, si: (p) => p.niveau === "uni", l: "Produire une déclaration de revenus, même avec peu de revenus, donne accès à des crédits." },
    { id: "s-prolonge", ton: "bon", ico: "📬", lieu: "classe", t: "Remise repoussée", d: "Le prof donne quatre jours de plus à tout le groupe.", e: { prep: 4, energie: 4, moral: 3 }, de: 5, l: "Un délai sert à améliorer ton travail, pas à le commencer plus tard." },
    { id: "s-panne", ton: "mauvais", ico: "💥", lieu: "chambre", t: "Ton ordinateur plante", d: "Écran noir, deux jours avant une remise. Ta dernière sauvegarde date de lundi.", e: { argent: -90, prep: -5, moral: -5 }, l: "Garde toujours une copie de tes travaux dans le nuage : la sauvegarde coûte deux clics." },
    { id: "s-rhume", ton: "mauvais", ico: "🤧", lieu: "chambre", t: "Gros rhume", d: "Nez bouché, tête lourde : la moitié de la semaine y passe.", e: { energie: -10, prep: -3 }, l: "Écris à tes profs dès le premier jour : les absences signalées tôt se rattrapent mieux." },
    { id: "s-bus", ton: "mauvais", ico: "🚌", lieu: "rue", t: "Autobus manqué, quiz commencé", d: "Tu arrives essoufflé, douze minutes en retard.", e: { prep: -3, moral: -4, energie: -3 }, si: (p) => p.trajet >= 20, l: "Les jours d'évaluation, vise l'autobus d'avant : c'est l'assurance la moins chère." },
    { id: "s-facture", ton: "mauvais", ico: "🧾", lieu: "chambre", t: "Facture oubliée", d: "Hydro-Québec te rappelle à l'ordre.", e: { argent: -95, moral: -3 }, si: (p) => p.logement === "coloc" || p.logement === "seul", l: "Mets tes factures en paiement automatique et garde un petit coussin pour les imprévus." },
    { id: "s-dent", ton: "mauvais", ico: "🦷", lieu: "chambre", t: "Mal de dents", d: "Une carie choisit le pire moment.", e: { argent: -110, energie: -5, moral: -3 }, rare: true, l: "Vérifie les assurances de ton association étudiante : elles couvrent souvent une partie des soins dentaires." },
    { id: "s-bruit", ton: "mauvais", ico: "🔊", lieu: "chambre", t: "Travaux à 7 h du matin", d: "Un marteau-piqueur chante sous ta fenêtre toute la semaine.", e: { energie: -7, moral: -3 }, l: "Trouve deux endroits d'étude de rechange : la bibliothèque en est un, un local vide en est un autre." },
    { id: "s-equipe", ton: "mauvais", ico: "😶", lieu: "biblio", t: "Un coéquipier disparaît", d: "Sa partie du travail aussi.", e: { prep: -4, energie: -5, moral: -3 }, de: 5, l: "Fixez dès le début qui fait quoi et pour quand, par écrit : ça évite les fantômes." },
    { id: "s-telephone", ton: "mauvais", ico: "📱", lieu: "chambre", t: "Trois heures de vidéos courtes", d: "Tu voulais regarder l'heure.", e: { prep: -4, energie: -5 }, l: "Laisse ton téléphone dans une autre pièce pendant l'étude : même éteint, il distrait." },
    { id: "s-blues", ton: "mauvais", ico: "🌧️", lieu: "chambre", t: "Le blues de novembre", d: "Il fait noir à 16 h 30 et tout te semble lourd.", e: { moral: -8, energie: -3 }, de: 10, a: 14, l: "Lumière du jour, mouvement et amis aident vraiment. Si ça dure, les services psychosociaux sont gratuits." },
    { id: "s-epicerie", ton: "mauvais", ico: "🛒", lieu: "travail", t: "L'épicerie a encore monté", d: "Ton panier habituel coûte 18 $ de plus.", e: { argent: -45, moral: -2 }, si: (p) => p.logement !== "famille", l: "Comparer les circulaires et cuisiner en lot fait baisser la facture sans manger moins bien." },
    { id: "s-tempete", ton: "mauvais", ico: "🌨️", lieu: "rue", t: "Tempête de neige", d: "Deux heures pour faire un trajet de vingt minutes.", e: { energie: -6, moral: -2 }, de: 12, si: (p) => p.trajet >= 20, l: "Garde une version numérique de tes notes : une journée de tempête devient une journée d'étude." },
  ],

  /* Leçons des imprévus communs (data-vie.js) et des histoires (data-histoires.js). */
  lecons: {
    quart: "Avant de dire oui à un quart de plus, regarde ton calendrier d'évaluations, pas seulement ton compte.",
    grippe: "Se reposer dès le début raccourcit la maladie. Demande les notes manquées dans les deux jours.",
    equipe: "Un problème d'équipe nommé tôt se règle ; nommé la veille, il explose.",
    cell: "Un petit coussin d'urgence de quelques centaines de dollars transforme une catastrophe en contretemps.",
    party: "Une sortie prévue dans ton horaire repose ; une sortie qui déborde se paie deux jours.",
    atelier: "Deux heures pour apprendre à apprendre rapportent dans tous tes cours.",
    bourse: "Fais au moins deux demandes de bourses par année : beaucoup d'argent n'est jamais réclamé.",
    club: "L'engagement étudiant aide à persévérer : on lâche moins quand on a une équipe.",
    quiz: "Une révision de dix minutes après chaque cours rend les quiz surprises beaucoup moins surprenants.",
    visite: "Garder contact avec ses proches protège le moral, même dans les grosses semaines.",
    stage: "Postuler tôt compte plus qu'un CV parfait : les places partent souvent dès l'automne.",
    loyer: "Un bail engage tous ses signataires : prévois ensemble ce qui arrive si quelqu'un part.",
    nuit: "Les écrans du soir volent le sommeil où la mémoire se consolide : coupe-les une heure avant de dormir.",
    voisins: "Un environnement calme vaut des heures d'étude : change de lieu avant de perdre la semaine.",
    transport: "Garde un plan B de transport pour les jours d'examens.",
    triche: "Le plagiat peut mener à un zéro, à l'échec du cours ou à une note au dossier. Le devoir honnête, lui, prépare à l'examen.",
    benevolat: "Le bénévolat donne de l'expérience à mettre dans un CV et dans une demande de bourse.",
    famille: "Quand tu dis oui, fixe la durée : aider trois heures, c'est aider.",
    solde: "Attends 48 heures avant un achat non prévu : l'envie passe souvent.",
    procrastination: "On procrastine surtout pour éviter une émotion : commence par cinq minutes, le plus dur est de s'y mettre.",
    notebasse: "Une copie corrigée est le meilleur guide d'étude : comprends chaque erreur avant de tourner la page.",
    tuteur: "Enseigner une matière est une des meilleures façons de la maîtriser, et en plus on te paie.",
    velo: "Un bon cadenas en U et le numéro de série en photo : deux minutes qui évitent bien des ennuis.",
    stress: "Le stress se traite mieux tôt que tard. Les services psychosociaux sont gratuits et confidentiels.",
    jeu: "Le plaisir a sa place dans l'horaire : fixe la fin avant de commencer.",
    frigo: "Cuisiner en lot le dimanche fait gagner du temps, de l'argent et de l'énergie.",
    horaire: "Donne ton horaire de cours par écrit à ton employeur au début de la session.",
    dissert: "Un plan fait tôt laisse ton cerveau travailler en arrière-plan pendant des jours.",
    abandon: "Abandonner un cours avant la date limite évite un échec au bulletin, mais parles-en d'abord à ton API.",
    portes: "Visiter un campus aide à choisir : prépare trois questions pour les étudiants, pas seulement pour les kiosques.",
    coter: "La cote R dépend de tes notes et de la force de ton groupe : ta seule prise, c'est ta méthode.",
    rapport: "Un long rapport se découpe : une section par jour bat vingt pages un dimanche.",
    examblanc: "Se tester dans les vraies conditions est l'une des méthodes les plus efficaces connues.",
    bourserecherche: "Un dossier refusé est un brouillon payé en expérience : garde-le pour l'an prochain.",
    hausse: "Au Québec, un locataire peut refuser une hausse et garder son logement : informe-toi avant de répondre.",
    entrevue: "Prépare trois histoires courtes qui montrent ce que tu sais faire : elles servent à presque toutes les questions.",
    plagiat: "Reconnaître une erreur vite et honnêtement limite souvent les dégâts.",
    rentree: "Les amitiés de la première semaine deviennent souvent tes groupes d'étude de décembre.",
    relache: "Une relâche équilibrée : trois jours de vrai repos, puis une remise à jour en douceur.",
    prof: "Une question précise au prof avant l'examen vaut une soirée de relecture.",
    eq1: "Dans une équipe, le premier travail est de décider qui fait quoi et pour quand.",
    eq2: "Parler directement et sans accuser règle la plupart des conflits d'équipe.",
    eq3: "Répéter un oral à voix haute, debout et chronométré, change tout.",
    maya1: "Étudier à deux peut aider à tenir le rythme, si on étudie vraiment.",
    maya2: "Écouter et accompagner vers une ressource : on n'a pas à porter seul les problèmes d'un ami.",
    maya3: "Se questionner à tour de rôle, c'est de la récupération active à deux.",
    job1: "Un horaire de travail se négocie, surtout en période d'examens.",
    job3: "La fiabilité est la qualité que les employeurs récompensent en premier.",
    coloc1: "En colocation, un tableau des tâches évite plus de chicanes que dix discussions.",
    coloc2: "Partage tes dates d'examens avec tes colocs dès le début de la session.",
    fam1: "Un rendez-vous fixe avec la famille rassure tout le monde et protège ton temps le reste de la semaine.",
    fam2: "Aider quelqu'un à comprendre révise aussi tes propres bases.",
    doute1: "Douter de son programme est normal. Une conseillère d'orientation aide à y voir clair, gratuitement.",
    doute2: "Avant de changer de programme, vérifie si le problème est la matière ou la méthode.",
    fam3: "Un merci coûte peu et fait du bien aux deux : dis à tes proches ce que leur soutien change.",
    job2: "Dans un rush, traite une chose à la fois : la précision va plus vite que la panique.",
    coloc3: "Au Québec, un bail se reconduit automatiquement : donne ton avis écrit dans les délais si tu veux partir.",
    pedago: "Un jour sans cours se planifie la veille, sinon il disparaît tout seul.",
    permis: "Compare le coût total : cours, assurance et essence pèsent plus que le prix de l'examen.",
    concours: "Les petits concours étudiants attirent peu de monde : tes chances y sont meilleures que tu penses.",
    intercegep: "Une activité avec une équipe et une date te fait décrocher pour vrai, et enrichit ton CV.",
    coeur: "La vie ne s'arrête pas pendant la session : l'important est de garder ton équilibre.",
    rendezvous: "Un bon moment n'a pas besoin de coûter cher : prévois tes sorties dans ton budget.",
    match: "Le sport d'équipe fait baisser le stress, même quand on perd.",
    finale: "Monter sur scène entraîne aussi tes exposés oraux.",
    patron: "Avant d'accepter une promotion, demande combien d'heures elle ajoute en période d'examens.",
    cinqasept: "Une heure suffit souvent pour rencontrer du monde : l'effet sur ton réseau est là, sans la fatigue.",
    echange: "Un échange se prépare environ un an d'avance : note les dates limites dès maintenant.",
    greve: "Pendant une grève, les évaluations sont reportées, rarement annulées : garde le rythme.",
    hackathon: "Les projets faits en équipe se racontent très bien en entrevue de stage.",
    auxiliaire: "Travailler pour un prof paie, apprend un métier et donne une future lettre de recommandation.",
    doute3: "Changer de programme n'est pas un échec : c'est une décision mieux informée.",
  },
};
