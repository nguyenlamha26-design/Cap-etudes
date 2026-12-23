/* Méthodes d'étude : fiches de la page « Méthodes d'étude » et effets dans la simulation.
 *
 * preuve : « forte », « moyenne », « pratique » (utile, mais moins étudiée) ou « faible », d'après la synthèse
 * de Dunlosky et collègues (2013) pour les techniques qu'elle évalue.
 * jeu(c) → { f: rendement de l'étude (1 = normal), energie, moral, r: raison affichée }.
 * c = { w, dans: semaines avant la prochaine évaluation, energie, moral, prep, suite: semaines de suite avec
 * cette méthode, profil, amis: meilleure relation avec un camarade }. */
(function () {
  const memoire = /infirmier|sante|uni-sciences|humaines|sociales/, problemes = /cegep-sciences|genie|info|admin/, idees = /arts|humaines|sociales/;

  CE.METHODES = [
    { id: "test", nom: "Se tester", autre: "récupération active", preuve: "forte", temps: "10 à 20 min par cours", accroche: "Ferme le livre et retrouve la réponse de mémoire.",
      principe: "Chaque fois que tu vas chercher une information dans ta tête, tu renforces le chemin qui y mène. L'effort de se rappeler fait apprendre bien plus que de relire.",
      etapes: ["Lis une section de tes notes (5 à 10 minutes).", "Ferme tout. Écris ou dis à voix haute ce que tu as retenu.", "Rouvre tes notes et corrige avec un stylo d'une autre couleur.", "Recommence demain, en commençant par ce que tu avais oublié."],
      exemple: "En histoire : au lieu de relire le chapitre, écris de mémoire les trois causes de la Révolution tranquille, puis vérifie.",
      quand: "Partout, toute la session. C'est la méthode de base.", piege: "Regarder la réponse trop vite. Laisse-toi au moins une minute de recherche.",
      jeu: (c) => ({ f: c.suite >= 2 ? 1.11 : 1.07, energie: -1, r: c.suite >= 2 ? "L'habitude de te tester est prise : tu retiens de mieux en mieux." : "Chercher la réponse de mémoire fait travailler ton cerveau." }) },

    { id: "espacee", nom: "Répétition espacée", autre: "fiches et boîtes de Leitner", preuve: "forte", temps: "15 min par jour", accroche: "Un peu, souvent, juste avant d'oublier.",
      principe: "On oublie vite au début. Revoir la matière à intervalles de plus en plus longs aplatit cette courbe de l'oubli : quatre séances de 30 minutes valent mieux qu'une de deux heures.",
      etapes: ["Fais des fiches : question d'un côté, réponse de l'autre.", "Range-les dans la boîte 1, à revoir chaque jour.", "Bonne réponse : la fiche avance d'une boîte (2 = aux 3 jours, 3 = chaque semaine).", "Mauvaise réponse : elle retourne à la boîte 1."],
      exemple: "En anatomie : dix nouvelles fiches par jour, et cinq minutes de révision dans l'autobus.",
      quand: "Vocabulaire, dates, formules, définitions, anatomie, langues.", piege: "Commencer la semaine de l'examen : il faut du temps entre les séances.",
      jeu: (c) => ({ f: 0.96 + 0.05 * Math.min(c.suite, 3) + (memoire.test(c.profil) ? 0.04 : 0), r: c.suite >= 2 ? "Tes révisions espacées s'accumulent : la mémoire tient." : "Première semaine de fiches : l'effet grandira si tu continues." }) },

    { id: "blanc", nom: "Examen blanc", autre: "dans les vraies conditions", preuve: "forte", temps: "1 à 3 h", accroche: "Répète l'examen avant l'examen.",
      principe: "S'exercer dans les conditions réelles montre ce que tu ignores pendant qu'il est encore temps de l'apprendre, et rend le jour de l'examen moins stressant.",
      etapes: ["Trouve d'anciens examens permis par ton prof, ou fabrique-en un avec les exercices du manuel.", "Installe-toi sans notes ni téléphone, avec une minuterie.", "Corrige et classe tes erreurs : notion, méthode ou inattention.", "Étudie seulement ce que tu as raté, puis refais ces questions."],
      exemple: "En calcul : un ancien final chronométré deux semaines avant, un autre une semaine avant.",
      quand: "Les deux semaines avant une évaluation.", piege: "Le faire la veille : tu découvres tes trous trop tard.",
      jeu: (c) => c.dans <= 1 ? { f: 1.2, energie: -3, r: "Évaluation toute proche : l'examen blanc t'a montré exactement quoi revoir." } : { f: 0.96, energie: -3, r: "L'évaluation est encore loin : tu n'as pas vu assez de matière pour un examen blanc." } },

    { id: "entrelace", nom: "Pratique entrelacée", autre: "mélanger les types de problèmes", preuve: "moyenne", temps: "45 à 60 min", accroche: "Mélange les chapitres au lieu de les faire en bloc.",
      principe: "Quand tous les exercices se ressemblent, tu appliques sans réfléchir. En les mélangeant, tu apprends à reconnaître quelle méthode utiliser, exactement comme à l'examen.",
      etapes: ["Choisis deux ou trois chapitres ou types de problèmes.", "Fais un exercice de chacun, à tour de rôle.", "Avant de calculer, nomme la méthode et dis pourquoi.", "Reviens sur ceux où tu as choisi la mauvaise méthode."],
      exemple: "En physique : un problème de forces, un d'énergie, un de mouvement, puis on recommence.",
      quand: "Maths, physique, chimie, comptabilité, programmation.", piege: "Trouver ça plus dur et abandonner : c'est justement ce qui fait apprendre.",
      jeu: (c) => problemes.test(c.profil) ? { f: 1.13, energie: -1, r: "Tes cours sont pleins de problèmes à résoudre : mélanger les types t'entraîne à choisir la bonne méthode." } : { f: 1.0, energie: -1, r: "Utile, mais ton programme compte peu de problèmes à mélanger." } },

    { id: "feynman", nom: "Expliquer simplement", autre: "technique de Feynman", preuve: "moyenne", temps: "15 à 30 min", accroche: "Si tu peux l'expliquer à un enfant, tu l'as compris.",
      principe: "Expliquer avec des mots simples t'oblige à relier les idées. L'endroit où tu bloques est précisément celui que tu dois étudier.",
      etapes: ["Écris le concept en haut d'une feuille.", "Explique-le comme à quelqu'un de 12 ans, à voix haute, sans jargon.", "Note chaque endroit où tu hésites et retourne à tes notes.", "Recommence plus simplement, avec un exemple ou une comparaison."],
      exemple: "En statistiques : l'écart type, expliqué avec des tartes plus ou moins grosses.",
      quand: "Concepts difficiles, oraux, philosophie, sciences.", piege: "Réciter la définition du manuel : ce n'est pas expliquer.",
      jeu: (c) => c.prep >= 58 ? { f: 1.12, moral: 1, r: "Tu connais assez la matière pour l'expliquer : les derniers flous disparaissent." } : { f: 0.98, r: "Difficile d'expliquer ce qu'on n'a pas encore appris : bâtis d'abord ta base." } },

    { id: "pourquoi", nom: "Demander pourquoi", autre: "élaboration", preuve: "moyenne", temps: "pendant la lecture", accroche: "Transforme chaque fait en question.",
      principe: "Une information isolée s'oublie. En te demandant « pourquoi ? » et « quel lien avec ce que je sais déjà ? », tu l'accroches à d'autres souvenirs.",
      etapes: ["Avant de lire, change chaque titre en question.", "Après chaque paragraphe, demande : pourquoi est-ce vrai ?", "Fais un lien avec un autre cours ou avec ta vie.", "Écris ta réponse en une phrase, dans tes mots."],
      exemple: "En économie : « Pourquoi le loyer monte-t-il quand les étudiants reviennent en septembre ? »",
      quand: "Lectures longues, sciences humaines, biologie, droit.", piege: "Se contenter de « parce que c'est écrit ».",
      jeu: (c) => memoire.test(c.profil) || idees.test(c.profil) ? { f: 1.1, r: "Dans un programme plein de lectures, tes « pourquoi ? » relient les idées entre elles." } : { f: 1.03, r: "Tes « pourquoi ? » t'aident à comprendre d'où viennent les formules." } },

    { id: "cornell", nom: "Notes Cornell", autre: "une page en trois zones", preuve: "pratique", temps: "10 min après le cours", accroche: "Des notes qui se transforment en questions.",
      principe: "Une page divisée en trois : les notes, une colonne de questions et un résumé. Tes notes deviennent un outil pour te tester.",
      etapes: ["Trace une colonne étroite à gauche et une bande en bas.", "Pendant le cours, écris à droite, en abrégé.", "Le soir même, écris à gauche une question par idée.", "En bas, résume la page en deux phrases. Pour réviser, cache la droite."],
      exemple: "En philosophie : à gauche « Que veut dire Platon par… ? », à droite l'explication du prof.",
      quand: "Dès la première semaine, dans tous les cours magistraux.", piege: "Tout recopier au propre : dix minutes suffisent.",
      jeu: (c) => c.w <= 6 ? { f: 1.11, r: "En début de session, de bonnes notes te font gagner des heures plus tard." } : { f: 1.0, r: "Tes notes sont belles, mais la session est avancée : il faut surtout te tester." } },

    { id: "carte", nom: "Carte mentale", autre: "schéma en branches", preuve: "pratique", temps: "20 à 30 min", accroche: "Vois tout le chapitre d'un seul coup d'œil.",
      principe: "Placer l'idée centrale au milieu et les liens autour montre la structure d'un sujet : ce qui est important, ce qui en dépend.",
      etapes: ["Écris le sujet au centre d'une feuille horizontale.", "Ajoute de trois à six grandes branches.", "Complète avec des mots-clés, jamais des phrases.", "Refais-la de mémoire, puis compare."],
      exemple: "Pour une dissertation : la thèse au centre, un argument par branche, une preuve au bout.",
      quand: "Trouver des idées, planifier un travail, résumer un chapitre.", piege: "Y passer la soirée à choisir des couleurs.",
      jeu: (c) => idees.test(c.profil) || (c.w >= 9 && c.w <= 11) ? { f: 1.11, moral: 1, r: "Parfait pour organiser des idées et préparer ton travail de session." } : { f: 0.99, r: "Belle vue d'ensemble, mais il reste à pratiquer." } },

    { id: "pomodoro", nom: "Pomodoro", autre: "25 minutes, puis une pause", preuve: "pratique", temps: "blocs de 30 min", accroche: "Commencer devient facile.",
      principe: "Promettre 25 minutes, c'est beaucoup moins intimidant que « toute la soirée ». Les pauses régulières gardent ton attention fraîche.",
      etapes: ["Choisis une seule tâche, précise.", "Mets ton téléphone dans une autre pièce et règle la minuterie à 25 minutes.", "Travaille jusqu'à la sonnerie, puis prends 5 minutes de pause, debout.", "Après quatre blocs, prends une pause de 15 à 30 minutes."],
      exemple: "Quatre pomodoros : deux de calcul, un de lecture, un pour relire ta dissertation.",
      quand: "Quand tu procrastines, quand tu es fatigué ou distrait.", piege: "Passer ta pause sur ton téléphone : cinq minutes en deviennent trente.",
      jeu: (c) => c.energie < 55 || c.moral < 55 ? { f: 1.11, energie: 4, moral: 1, r: "Tu étais à plat : les petits blocs t'ont permis d'avancer sans t'épuiser." } : { f: 1.03, energie: 2, r: "Tes blocs sont réguliers et tes pauses te gardent frais." } },

    { id: "groupe", nom: "Groupe d'étude", autre: "s'enseigner à tour de rôle", preuve: "pratique", temps: "1 à 2 h par semaine", accroche: "Celui qui explique est celui qui apprend.",
      principe: "Un bon groupe combine trois forces : on se teste, on s'explique et on se motive. Un mauvais groupe jase.",
      etapes: ["Trois ou quatre personnes, pas plus.", "Chacun prépare une notion à enseigner avant la rencontre.", "Posez-vous des questions à tour de rôle, sans regarder les notes.", "Terminez par une liste de ce qu'il reste à clarifier."],
      exemple: "Le mercredi à 16 h : chacun apporte cinq questions d'examen inventées.",
      quand: "Avant les examens, dans les cours difficiles, quand le moral baisse.", piege: "Arriver sans avoir rien préparé.",
      jeu: (c) => c.amis >= 58 ? { f: 1.1, moral: 5, r: "Vous vous connaissez bien : le groupe se teste pour vrai, et l'ambiance est bonne." } : { f: 1.0, moral: 4, r: "Le groupe se rode encore. Bon pour le moral, en attendant." } },

    { id: "relecture", nom: "Relire et surligner", autre: "l'habitude à dépasser", preuve: "faible", temps: "long", accroche: "Rassurant, mais peu efficace.",
      principe: "Relire rend le texte familier, et on confond cette familiarité avec le savoir. Le jour de l'examen, le livre est fermé.",
      etapes: ["Garde la première lecture : elle est nécessaire.", "Surligne très peu, et seulement à la deuxième lecture.", "Ensuite, ferme le livre et passe à une autre méthode : te tester."],
      exemple: "« Je l'ai relu quatre fois ! » Oui, mais peux-tu le raconter sans le livre ?",
      quand: "Comme première étape seulement.", piege: "S'arrêter là.",
      jeu: () => ({ f: 0.86, energie: 1, r: "La page te semble familière, mais ta mémoire a peu travaillé." }) },
  ];

  CE.METHODES_PREUVE = {
    forte: { t: "Preuve forte", c: "ok", d: "Très efficace selon la recherche, pour presque toutes les matières." },
    moyenne: { t: "Preuve modérée", c: "info", d: "Efficace selon la recherche, surtout dans certaines matières." },
    pratique: { t: "Outil pratique", c: "mid", d: "Aide à s'organiser ou à se motiver ; à combiner avec « Se tester »." },
    faible: { t: "Peu efficace", c: "ko", d: "Peu efficace seule, selon la recherche." },
  };

  /* « Mon problème, c'est… » → méthodes conseillées. */
  CE.METHODES_PROBLEMES = [
    { t: "J'oublie tout après l'examen", m: ["espacee", "test"] },
    { t: "Je n'arrive pas à commencer", m: ["pomodoro", "groupe"] },
    { t: "Je comprends en classe, mais je bloque à l'examen", m: ["blanc", "entrelace", "test"] },
    { t: "J'ai trop de lectures", m: ["pourquoi", "cornell", "carte"] },
    { t: "Je ne comprends pas un concept", m: ["feynman", "pourquoi", "groupe"] },
    { t: "Je dois écrire un travail", m: ["carte", "pomodoro"] },
  ];
  CE.METHODES_SOURCE = { t: "Dunlosky et coll., « Improving Students' Learning With Effective Learning Techniques », Psychological Science in the Public Interest, 2013", u: "https://doi.org/10.1177/1529100612453266" };
})();
