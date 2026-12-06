// Réglages de la page de vente — seul fichier à modifier au déploiement.
window.MA_CONFIG = {
  /** serveur de vente (shop/server), sans « / » final */
  serverUrl: 'https://math-adventure.bisous.me',
  /** l'appli en ligne : sans licence, elle s'ouvre en version d'essai */
  appUrl: 'https://math-adventure-app-sooty.vercel.app/',
  /** vidéos d'installation pour les parents */
  guideUrl: 'https://math-adventure-app-sooty.vercel.app/guide/',
  /** ID du pixel Meta (laisser vide pour désactiver) */
  pixelId: '1149409637780474',
  whatsapp: '2290161879788',
  price: 4900,
  /** prix barré affiché (mettre 0 pour ne pas en afficher). Pendant le lancement, c'est le prix d'après. */
  oldPrice: 0,
  /**
   * Prix de lancement : compte à rebours vers une VRAIE date, la même pour tous les visiteurs.
   * Après endsAt, la page affiche priceAfter : changer le prix dans Chariow le même jour
   * (puis mettre price = priceAfter et launch = null ici).
   */
  /** code : code promo Chariow envoyé tout seul avec le paiement pendant l'offre (le prix Chariow ne bouge pas) */
  launch: null, // offre du jour 03/12 (2 900 F, code DAY2000) arrêtée à 15 h ; ancien réglage : { endsAt: '2026-12-03T23:59:59+00:00', priceAfter: 4900, code: 'DAY2000' }. Black Friday retiré le 29/11 (bandeau + compte à rebours) ; ancien réglage : { endsAt: '2026-12-05T23:59:59+01:00', priceAfter: 7900 }
  /** pays du numéro proposé si le lien de la pub (?c=bf) et le fuseau horaire du téléphone ne disent rien */
  defaultCountry: 'GA',
  /** ID du projet Microsoft Clarity (clarity.microsoft.com → Paramètres → ID du projet ; vide = désactivé) */
  clarityId: 'zk9uufyf0p',
  /** réduction du code personnel montré aux visiteurs qui reviennent (code Chariow MATH1000 côté serveur ; 0 = désactivé) */
  promoOff: 0,
  /**
   * Test A/B du message d'accueil (titre, sous-titre, section « chez nous ») : chaque nouveau visiteur
   * tire une variante au hasard dans `variants` et la garde. Résultats par variante sur /stats.
   * conges (B) = « Les congés arrivent. Occupez vos enfants avec des jeux amusants… »
   * jeu (C) = « Et si les maths devenaient le jeu préféré de vos enfants ? »
   * comprendre = l'ancien message (visible seulement avec ?h=comprendre).
   * Après `until`, tout le monde voit `after`. Un lien de pub peut forcer sa variante : ?h=conges.
   */
  /**
   * Test des prix (05/12) : chaque nouveau visiteur tire un prix dans `variants` et le garde.
   * Le prix Chariow reste 4 900 F ; le serveur ajoute le code qui va avec (PRICE_CODES : 3900 → MATH1000, 2900 → DAY2000).
   * Pas de prix barré : on mesure le prix seul. ?p=3900 force un prix (lien de pub ou pour vérifier).
   * Après `until`, tout le monde voit `after`. Mettre null pour arrêter le test (retour à `price`).
   */
  /**
   * Avis de parents (section « Ils l'ont acheté ») : captures WhatsApp rendues par
   * node scripts/vitrine/whatsapp/render.mjs (qui affiche le bloc à coller ici).
   * Uniquement de vraies réponses d'acheteurs, avec leur accord. Liste vide = section masquée.
   */
  avis: [
    {"img": "assets/avis/lamine.webp", "w": 780, "h": 954, "alt": "Message WhatsApp d'un parent : « Bonjour Marc. Oui, il a déjà commencé à jouer. Ce qui m'étonne, c'est qu'il me demande lui-même de lui donner le téléphone pour jouer. D'habitude, c'est plutôt compliqué de lui proposer des exercices. Les petits défis où il faut trouver la bonne réponse. Il aime bien recommencer quand il se trompe. »", "who": "Lamine O."},
    {"img": "assets/avis/diane.webp", "w": 780, "h": 998, "alt": "Message WhatsApp d'un parent : « Bonjour Marc. Oui, elle aime beaucoup. Ce que j'apprécie surtout, c'est qu'elle peut choisir elle-même les jeux et essayer de trouver les réponses. Pas toujours. Je lui explique parfois certaines choses, mais elle arrive à faire plusieurs activités toute seule. C'est pratique quand je suis occupée. »", "who": "Diane Y."},
    {"img": "assets/avis/blaise.webp", "w": 780, "h": 910, "alt": "Message WhatsApp d'un parent : « Bonjour Marc. Franchement, c'est une bonne initiative. Les jeux sont intéressants et le fait de pouvoir les utiliser sans connexion est vraiment pratique. Oui, c'est même ce que j'apprécie le plus. Une fois installé, on n'a pas besoin de chercher une connexion pour que l'enfant puisse jouer. »", "who": "Blaise K."},
    {"img": "assets/avis/chamberlain.webp", "w": 780, "h": 998, "alt": "Message WhatsApp d'un parent : « Bonjour Marc. Oui, je trouve que c'est une bonne façon de revoir les notions de l'école. On peut lui proposer quelques jeux après les cours au lieu de toujours lui donner des exercices dans son cahier. Il préfère ça aux exercices classiques, surtout quand il y a des défis à relever. Ça change un peu sa routine. »", "who": "Chamberlain M."},
    {"img": "assets/avis/joel.webp", "w": 780, "h": 1042, "alt": "Message WhatsApp d'un parent : « Bonjour Marc. Oui, franchement ça va. Au début je devais lui montrer comment faire, mais maintenant il comprend mieux le fonctionnement. Les additions et les multiplications surtout. J'aime bien le fait qu'il ne soit pas seulement devant une question avec des chiffres, il doit aussi manipuler les choses. »", "who": "Joël K."},
    {"img": "assets/avis/arnaud.webp", "w": 780, "h": 998, "alt": "Message WhatsApp d'un parent : « Bonjour. J'ai parcouru plusieurs jeux avec mon fils. C'est assez varié, il y a des activités différentes et ça évite qu'il fasse toujours la même chose. Oui, ceux où il faut résoudre des petits problèmes. Il aime bien chercher avant de valider sa réponse. C'est intéressant à voir. »", "who": "Arnaud O."},
  ],
  priceTest: { variants: [4900, 3900, 2900], until: '2027-01-05T23:59:59+00:00', after: 4900 },
  heroTest: { variants: ['jeu', 'conges'], until: '2027-01-05T23:59:59+00:00', after: 'jeu' },
};
